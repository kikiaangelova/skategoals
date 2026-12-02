CREATE OR REPLACE FUNCTION public.parent_can_participate(_uid uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT (_uid = auth.uid() OR auth.role() = 'service_role')
    AND EXISTS (SELECT 1 FROM public.community_members m
      WHERE m.user_id = _uid AND m.role = 'parent' AND m.rules_accepted_at IS NOT NULL AND NOT m.is_blocked)
    AND EXISTS (SELECT 1 FROM public.parent_links l
      WHERE l.parent_id = _uid AND l.status = 'confirmed')
$function$;

CREATE OR REPLACE FUNCTION public.community_report_threshold()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.post_id IS NOT NULL AND (SELECT count(DISTINCT reporter_id) FROM public.community_reports WHERE post_id = NEW.post_id AND NOT resolved) >= 3 THEN
    UPDATE public.community_posts SET status = 'hidden' WHERE id = NEW.post_id AND status = 'published';
  END IF;
  IF NEW.comment_id IS NOT NULL AND (SELECT count(DISTINCT reporter_id) FROM public.community_reports WHERE comment_id = NEW.comment_id AND NOT resolved) >= 3 THEN
    UPDATE public.community_comments SET status = 'hidden' WHERE id = NEW.comment_id AND status = 'published';
  END IF;
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.community_report_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  NEW.reporter_id := auth.uid();
  NEW.resolved := false;
  NEW.created_at := now();
  IF (SELECT count(*) FROM public.community_reports r
      WHERE r.reporter_id = NEW.reporter_id AND r.created_at > now() - interval '1 day') >= 5 THEN
    RAISE EXCEPTION 'report_rate_limit';
  END IF;
  RETURN NEW;
END $function$;

REVOKE EXECUTE ON FUNCTION public.community_report_guard() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS community_report_guard ON public.community_reports;
CREATE TRIGGER community_report_guard BEFORE INSERT ON public.community_reports
  FOR EACH ROW EXECUTE FUNCTION public.community_report_guard();