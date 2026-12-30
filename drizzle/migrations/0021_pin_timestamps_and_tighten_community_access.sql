-- 1. Server-owned timestamps
CREATE OR REPLACE FUNCTION public.pin_row_timestamps()
RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
BEGIN
  IF coalesce(auth.role(), '') NOT IN ('anon', 'authenticated') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.created_at := now();
    IF TG_NARGS > 0 AND TG_ARGV[0] = 'updated_at' THEN
      NEW := jsonb_populate_record(NEW, jsonb_build_object('updated_at', now()));
    END IF;
  ELSE
    NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER pin_row_timestamps BEFORE INSERT OR UPDATE ON public.training_sessions FOR EACH ROW EXECUTE FUNCTION public.pin_row_timestamps();
CREATE TRIGGER pin_row_timestamps BEFORE INSERT OR UPDATE ON public.journal_entries FOR EACH ROW EXECUTE FUNCTION public.pin_row_timestamps();
CREATE TRIGGER pin_row_timestamps BEFORE INSERT OR UPDATE ON public.jump_attempts FOR EACH ROW EXECUTE FUNCTION public.pin_row_timestamps();
CREATE TRIGGER pin_row_timestamps BEFORE INSERT OR UPDATE ON public.goals FOR EACH ROW EXECUTE FUNCTION public.pin_row_timestamps('updated_at');
CREATE TRIGGER pin_row_timestamps BEFORE INSERT OR UPDATE ON public.mind_journal_entries FOR EACH ROW EXECUTE FUNCTION public.pin_row_timestamps('updated_at');
CREATE TRIGGER pin_row_timestamps BEFORE INSERT OR UPDATE ON public.contact_messages FOR EACH ROW EXECUTE FUNCTION public.pin_row_timestamps();
CREATE TRIGGER pin_row_timestamps BEFORE INSERT OR UPDATE ON public.community_comments FOR EACH ROW EXECUTE FUNCTION public.pin_row_timestamps();

-- 2. Member card: server-owned rules acceptance, blocked members cannot edit
CREATE OR REPLACE FUNCTION public.community_members_guard()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.is_blocked := false;
    NEW.approved_at := NULL;
    NEW.age_confirmed_at := NULL;
    NEW.created_at := now();
    IF NEW.rules_accepted_at IS NOT NULL THEN NEW.rules_accepted_at := now(); END IF;
  ELSE
    NEW.role := OLD.role; NEW.age := OLD.age; NEW.is_blocked := OLD.is_blocked; NEW.user_id := OLD.user_id;
    NEW.approved_at := OLD.approved_at;
    NEW.age_confirmed_at := OLD.age_confirmed_at;
    NEW.created_at := OLD.created_at;
    IF OLD.is_blocked THEN
      NEW.nickname := OLD.nickname; NEW.avatar_key := OLD.avatar_key; NEW.discipline := OLD.discipline;
      NEW.rules_accepted_at := OLD.rules_accepted_at;
    ELSIF OLD.rules_accepted_at IS NOT NULL THEN
      NEW.rules_accepted_at := OLD.rules_accepted_at;
    ELSIF NEW.rules_accepted_at IS NOT NULL THEN
      NEW.rules_accepted_at := now();
    END IF;
  END IF;
  NEW.nickname := btrim(NEW.nickname);
  RETURN NEW;
END $function$;

-- 3. Parents do not see a blocked skater's shared progress
CREATE OR REPLACE FUNCTION public.parent_child_view()
 RETURNS json LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid();
BEGIN
  IF NOT public.parent_can_participate(uid) THEN RAISE EXCEPTION 'not_allowed'; END IF;
  RETURN COALESCE((SELECT json_agg(x) FROM (
    SELECT l.id AS link_id, l.skater_id,
      COALESCE(m.nickname, pr.name) AS name,
      COALESCE(s.share_streak,false) AS share_streak, COALESCE(s.share_elements,false) AS share_elements, COALESCE(s.share_goals,false) AS share_goals,
      CASE WHEN s.share_streak THEN (SELECT COALESCE(json_agg(json_build_object('week', w.wk, 'count', w.n) ORDER BY w.wk), '[]'::json) FROM (
        SELECT date_trunc('week', t.date)::date AS wk, count(*) n FROM public.training_sessions t
        WHERE t.user_id = l.skater_id AND t.date >= current_date - 84 GROUP BY 1) w) END AS weeks,
      CASE WHEN s.share_elements THEN (SELECT COALESCE(json_agg(json_build_object('code', e.code, 'status', e.status) ORDER BY e.code), '[]'::json) FROM public.skater_elements e WHERE e.user_id = l.skater_id) END AS elements,
      CASE WHEN s.share_goals THEN (SELECT COALESCE(json_agg(g.title ORDER BY g.updated_at DESC), '[]'::json) FROM (SELECT title, updated_at FROM public.goals WHERE user_id = l.skater_id AND completed LIMIT 20) g) END AS completed_goals
    FROM public.parent_links l
    LEFT JOIN public.community_members m ON m.user_id = l.skater_id
    LEFT JOIN public.profiles pr ON pr.user_id = l.skater_id
    LEFT JOIN public.skater_share_settings s ON s.skater_id = l.skater_id
    WHERE l.parent_id = uid AND l.status = 'confirmed' AND NOT COALESCE(m.is_blocked, false)) x), '[]'::json);
END $function$;

-- 4. Feed shows a club name only to viewers who belong to that club
CREATE OR REPLACE FUNCTION public.community_feed(_group uuid)
 RETURNS json LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid();
BEGIN
  IF NOT public.community_can_view_group(uid, _group) THEN RAISE EXCEPTION 'not_allowed'; END IF;
  RETURN COALESCE((SELECT json_agg(x ORDER BY x.created_at DESC) FROM (
    SELECT p.id, p.kind, p.template_key, p.body, p.status, p.created_at, p.author_id = uid AS mine,
      m.nickname, m.avatar_key, m.discipline,
      (SELECT g.name FROM public.community_group_members gm JOIN public.community_groups g ON g.id = gm.group_id
        WHERE gm.user_id = p.author_id
          AND EXISTS (SELECT 1 FROM public.community_group_members v WHERE v.group_id = gm.group_id AND v.user_id = uid)
        ORDER BY gm.joined_at LIMIT 1) AS club,
      (SELECT COALESCE(json_object_agg(k.kind, k.n), '{}'::json) FROM (SELECT r.kind, count(*) n FROM public.community_reactions r WHERE r.post_id = p.id GROUP BY r.kind) k) AS reactions,
      (SELECT COALESCE(json_agg(r.kind), '[]'::json) FROM public.community_reactions r WHERE r.post_id = p.id AND r.user_id = uid) AS my_reactions,
      (SELECT COALESCE(json_agg(json_build_object('id', c.id, 'phrase_key', c.phrase_key, 'nickname', cm.nickname, 'avatar_key', cm.avatar_key) ORDER BY c.created_at), '[]'::json)
        FROM public.community_comments c JOIN public.community_members cm ON cm.user_id = c.author_id
        WHERE c.post_id = p.id AND c.status = 'published') AS comments
    FROM public.community_posts p JOIN public.community_members m ON m.user_id = p.author_id
    WHERE p.group_id = _group AND (p.status = 'published' OR (p.author_id = uid AND p.status = 'pending'))
    ORDER BY p.created_at DESC LIMIT 50) x), '[]'::json);
END $function$;

-- 5. Invite codes are readable only through an admin-only function
REVOKE SELECT ON public.community_groups FROM anon, authenticated;
GRANT SELECT (id, name, is_general, created_at) ON public.community_groups TO authenticated;

CREATE OR REPLACE FUNCTION public.community_admin_groups()
 RETURNS json LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'not_allowed'; END IF;
  RETURN COALESCE((SELECT json_agg(json_build_object('id', g.id, 'name', g.name, 'invite_code', g.invite_code, 'is_general', g.is_general) ORDER BY g.created_at)
    FROM public.community_groups g), '[]'::json);
END $function$;
REVOKE ALL ON FUNCTION public.community_admin_groups() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.community_admin_groups() TO authenticated;

-- 6. Skaters read only running challenges
DROP POLICY "See challenges" ON public.community_challenges;
CREATE POLICY "See challenges" ON public.community_challenges FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role)
    OR (public.community_can_participate(auth.uid())
      AND current_date BETWEEN starts_on AND ends_on
      AND (group_id IS NULL OR public.community_can_view_group(auth.uid(), group_id))));

-- 7. Moderation can change only the status of a post and the resolved flag of a report
REVOKE UPDATE ON public.community_posts FROM anon, authenticated;
GRANT UPDATE (status) ON public.community_posts TO authenticated;
REVOKE UPDATE ON public.community_reports FROM anon, authenticated;
GRANT UPDATE (resolved) ON public.community_reports TO authenticated;