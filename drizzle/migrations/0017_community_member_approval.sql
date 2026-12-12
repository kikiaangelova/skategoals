ALTER TABLE public.community_members ADD COLUMN approved_at timestamptz;

CREATE OR REPLACE FUNCTION public.community_members_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.is_blocked := false;
    NEW.approved_at := NULL;
  ELSE
    NEW.role := OLD.role; NEW.age := OLD.age; NEW.is_blocked := OLD.is_blocked; NEW.user_id := OLD.user_id;
    NEW.approved_at := OLD.approved_at;
  END IF;
  NEW.nickname := btrim(NEW.nickname);
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.community_can_participate(_uid uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT (_uid = auth.uid() OR auth.role() = 'service_role')
    AND EXISTS (SELECT 1 FROM public.community_members m
    WHERE m.user_id = _uid AND m.role = 'skater'
      AND m.approved_at IS NOT NULL
      AND m.rules_accepted_at IS NOT NULL AND NOT m.is_blocked
      AND (m.age >= 14 OR EXISTS (SELECT 1 FROM public.parent_links l WHERE l.skater_id = _uid AND l.status = 'confirmed')))
$function$;

CREATE OR REPLACE FUNCTION public.community_pending_members()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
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
    WHERE m.role = 'skater' AND m.approved_at IS NULL AND NOT m.is_blocked AND m.rules_accepted_at IS NOT NULL
  ), '[]'::json);
END $function$;

REVOKE ALL ON FUNCTION public.community_pending_members() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.community_pending_members() TO authenticated, service_role;