CREATE OR REPLACE FUNCTION public.community_can_participate(_uid uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT (_uid = auth.uid() OR auth.role() = 'service_role')
    AND EXISTS (SELECT 1 FROM public.community_members m
    WHERE m.user_id = _uid AND m.role = 'skater'
      AND m.rules_accepted_at IS NOT NULL AND NOT m.is_blocked
      AND (m.age >= 14 OR EXISTS (SELECT 1 FROM public.parent_links l WHERE l.skater_id = _uid AND l.status = 'confirmed')))
$function$;

CREATE OR REPLACE FUNCTION public.community_can_view_group(_uid uuid, _gid uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT (_uid = auth.uid() OR auth.role() = 'service_role')
    AND public.community_can_participate(_uid) AND (
    EXISTS (SELECT 1 FROM public.community_groups g WHERE g.id = _gid AND g.is_general)
    OR EXISTS (SELECT 1 FROM public.community_group_members gm WHERE gm.group_id = _gid AND gm.user_id = _uid))
$function$;

CREATE OR REPLACE FUNCTION public.community_can_view_post(_uid uuid, _pid uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT (_uid = auth.uid() OR auth.role() = 'service_role')
    AND EXISTS (SELECT 1 FROM public.community_posts p WHERE p.id = _pid AND p.status = 'published'
    AND public.community_can_view_group(_uid, p.group_id))
$function$;

REVOKE EXECUTE ON FUNCTION public.community_can_participate(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.community_can_view_group(uuid, uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.community_can_view_post(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.community_can_participate(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.community_can_view_group(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.community_can_view_post(uuid, uuid) TO authenticated, service_role;

-- Reports queue for a moderator; they never change someone else's content on their own.
DROP TRIGGER IF EXISTS community_report_threshold ON public.community_reports;
DROP TRIGGER IF EXISTS parent_report_threshold ON public.parent_reports;
DROP FUNCTION IF EXISTS public.community_report_threshold();
DROP FUNCTION IF EXISTS public.parent_report_threshold();

-- Challenge progress moves only through the step function: one step per day.
ALTER TABLE public.community_challenge_participants ADD COLUMN IF NOT EXISTS last_step_on date;
DROP POLICY IF EXISTS "Update own progress" ON public.community_challenge_participants;
REVOKE UPDATE ON public.community_challenge_participants FROM authenticated, anon;

CREATE OR REPLACE FUNCTION public.community_challenge_step(_challenge uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid(); result integer;
BEGIN
  IF uid IS NULL OR NOT public.community_can_participate(uid) THEN RAISE EXCEPTION 'not_allowed'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.community_challenges c
      WHERE c.id = _challenge AND current_date BETWEEN c.starts_on AND c.ends_on
        AND (c.group_id IS NULL OR public.community_can_view_group(uid, c.group_id))) THEN
    RAISE EXCEPTION 'not_allowed';
  END IF;
  UPDATE public.community_challenge_participants p
    SET progress = p.progress + 1, last_step_on = current_date
    FROM public.community_challenges c
    WHERE c.id = p.challenge_id AND p.challenge_id = _challenge AND p.user_id = uid
      AND p.progress < c.target
      AND (p.last_step_on IS NULL OR p.last_step_on < current_date)
    RETURNING p.progress INTO result;
  IF result IS NULL THEN
    IF EXISTS (SELECT 1 FROM public.community_challenge_participants p
        WHERE p.challenge_id = _challenge AND p.user_id = uid AND p.last_step_on = current_date) THEN
      RAISE EXCEPTION 'already_today';
    END IF;
    RAISE EXCEPTION 'not_allowed';
  END IF;
  RETURN result;
END $function$;

REVOKE EXECUTE ON FUNCTION public.community_challenge_step(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.community_challenge_step(uuid) TO authenticated, service_role;