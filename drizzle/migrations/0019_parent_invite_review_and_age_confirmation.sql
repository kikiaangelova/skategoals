ALTER TABLE public.parent_links ADD COLUMN approved_at timestamptz, ADD COLUMN locale text NOT NULL DEFAULT 'bg';
ALTER TABLE public.parent_links ADD CONSTRAINT parent_links_locale_check CHECK (locale IN ('bg','en'));
ALTER TABLE public.parent_links DROP CONSTRAINT parent_links_status_check;
ALTER TABLE public.parent_links ADD CONSTRAINT parent_links_status_check CHECK (status IN ('awaiting_review','pending','confirmed','revoked'));
ALTER TABLE public.parent_links ALTER COLUMN status SET DEFAULT 'awaiting_review';

ALTER TABLE public.community_members ADD COLUMN age_confirmed_at timestamptz;

CREATE OR REPLACE FUNCTION public.community_members_guard()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.is_blocked := false;
    NEW.approved_at := NULL;
    NEW.age_confirmed_at := NULL;
  ELSE
    NEW.role := OLD.role; NEW.age := OLD.age; NEW.is_blocked := OLD.is_blocked; NEW.user_id := OLD.user_id;
    NEW.approved_at := OLD.approved_at;
    NEW.age_confirmed_at := OLD.age_confirmed_at;
  END IF;
  NEW.nickname := btrim(NEW.nickname);
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.community_can_participate(_uid uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (_uid = auth.uid() OR auth.role() = 'service_role')
    AND EXISTS (SELECT 1 FROM public.community_members m
    WHERE m.user_id = _uid AND m.role = 'skater'
      AND m.approved_at IS NOT NULL
      AND m.age_confirmed_at IS NOT NULL
      AND m.rules_accepted_at IS NOT NULL AND NOT m.is_blocked
      AND (m.age >= 14 OR EXISTS (SELECT 1 FROM public.parent_links l WHERE l.skater_id = _uid AND l.status = 'confirmed')))
$function$;

CREATE OR REPLACE FUNCTION public.community_pending_members()
 RETURNS json LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'not_allowed'; END IF;
  RETURN COALESCE((
    SELECT json_agg(json_build_object(
      'user_id', m.user_id, 'nickname', m.nickname, 'age', m.age, 'discipline', m.discipline,
      'created_at', m.created_at, 'name', p.name, 'club', p.club, 'email', u.email) ORDER BY m.created_at)
    FROM public.community_members m
    LEFT JOIN public.profiles p ON p.user_id = m.user_id
    LEFT JOIN auth.users u ON u.id = m.user_id
    WHERE m.role = 'skater' AND (m.approved_at IS NULL OR m.age_confirmed_at IS NULL)
      AND NOT m.is_blocked AND m.rules_accepted_at IS NOT NULL
  ), '[]'::json);
END $function$;

CREATE OR REPLACE FUNCTION public.parent_invites_pending()
 RETURNS json LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'not_allowed'; END IF;
  RETURN COALESCE((
    SELECT json_agg(json_build_object(
      'id', l.id, 'parent_email', l.parent_email, 'created_at', l.created_at,
      'nickname', m.nickname, 'age', m.age, 'name', p.name, 'club', p.club, 'skater_email', u.email) ORDER BY l.created_at)
    FROM public.parent_links l
    LEFT JOIN public.community_members m ON m.user_id = l.skater_id
    LEFT JOIN public.profiles p ON p.user_id = l.skater_id
    LEFT JOIN auth.users u ON u.id = l.skater_id
    WHERE l.status = 'awaiting_review'
  ), '[]'::json);
END $function$;
REVOKE EXECUTE ON FUNCTION public.parent_invites_pending() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.parent_invites_pending() TO authenticated, service_role;