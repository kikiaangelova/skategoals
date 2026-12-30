ALTER TABLE public.training_sessions ADD COLUMN nerves integer CHECK (nerves BETWEEN 1 AND 10);
ALTER TABLE public.jump_attempts ADD COLUMN training_session_id uuid REFERENCES public.training_sessions(id) ON DELETE CASCADE;
CREATE INDEX jump_attempts_training_session_idx ON public.jump_attempts(training_session_id);
ALTER TABLE public.profiles ADD COLUMN onboarding_training boolean NOT NULL DEFAULT false, ADD COLUMN context_invitation_pending boolean NOT NULL DEFAULT false;
ALTER TABLE public.training_sessions DROP CONSTRAINT training_sessions_feeling_check;
ALTER TABLE public.training_sessions ADD CONSTRAINT training_sessions_feeling_check CHECK (feeling IN ('great','good','okay','tough','very_tough'));
CREATE FUNCTION public.save_training_with_jumps(_id uuid, _session jsonb, _jumps jsonb DEFAULT '[]'::jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); j jsonb; n integer; clean integer; existing public.training_sessions; BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'authentication_required'; END IF;
 IF _id IS NULL OR jsonb_typeof(_session) IS DISTINCT FROM 'object' OR jsonb_typeof(_jumps) IS DISTINCT FROM 'array' OR jsonb_array_length(_jumps)>24 THEN RAISE EXCEPTION 'invalid_training'; END IF;
 IF (_session->>'type') NOT IN ('on-ice','off-ice') OR (_session->>'type') IS NULL OR jsonb_typeof(_session->'activities') IS DISTINCT FROM 'array' OR jsonb_array_length(_session->'activities')=0 OR (_session->>'totalDuration')::integer NOT BETWEEN 1 AND 600 OR (_session->>'date') IS NULL THEN RAISE EXCEPTION 'invalid_training'; END IF;
 IF _session->>'nerves' IS NOT NULL AND (_session->>'nerves')::integer NOT BETWEEN 1 AND 10 THEN RAISE EXCEPTION 'invalid_nerves'; END IF;
 FOR j IN SELECT value FROM jsonb_array_elements(_jumps) LOOP
  n := (j->>'attempts')::integer; clean := (j->>'clean')::integer;
  IF n IS NULL OR clean IS NULL OR n NOT BETWEEN 0 AND 50 OR clean NOT BETWEEN 0 AND n OR j->>'jumpType' IS NULL OR j->>'jumpType' NOT IN ('toe-loop','salchow','loop','flip','lutz','axel') OR j->>'level' IS NULL OR j->>'level' NOT IN ('single','double','triple','quad') THEN RAISE EXCEPTION 'invalid_jumps'; END IF;
 END LOOP;
 IF EXISTS (SELECT 1 FROM jsonb_array_elements(_jumps) v GROUP BY v->>'jumpType',v->>'level' HAVING sum((v->>'attempts')::integer)>50) THEN RAISE EXCEPTION 'too_many_attempts'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(uid::text || _id::text,0));
 SELECT * INTO existing FROM public.training_sessions WHERE id=_id AND user_id=uid;
 IF FOUND THEN
  IF existing.date IS DISTINCT FROM (_session->>'date')::date OR existing.session_type IS DISTINCT FROM (_session->>'type') OR existing.activities IS DISTINCT FROM (_session->'activities') OR existing.total_duration IS DISTINCT FROM (_session->>'totalDuration')::integer OR existing.notes IS DISTINCT FROM (_session->>'notes') OR existing.feeling IS DISTINCT FROM (_session->>'feeling') OR existing.energy IS DISTINCT FROM (_session->>'energy') OR existing.nerves IS DISTINCT FROM (_session->>'nerves')::integer THEN RAISE EXCEPTION 'retry_payload_changed'; END IF;
  IF EXISTS (SELECT 1 FROM (SELECT v->>'jumpType' jt,v->>'level' lev,sum((v->>'attempts')::integer) attempts,sum((v->>'clean')::integer) clean FROM jsonb_array_elements(_jumps) v GROUP BY 1,2 HAVING sum((v->>'attempts')::integer)>0) requested FULL JOIN (SELECT jump_type jt,level lev,count(*) attempts,count(*) FILTER (WHERE landed) clean FROM public.jump_attempts WHERE training_session_id=_id AND user_id=uid GROUP BY 1,2) saved USING (jt,lev) WHERE requested.attempts IS DISTINCT FROM saved.attempts OR requested.clean IS DISTINCT FROM saved.clean) THEN RAISE EXCEPTION 'retry_payload_changed'; END IF;
  RETURN _id;
 END IF;
 INSERT INTO public.training_sessions(id,user_id,date,session_type,activities,total_duration,notes,feeling,energy,nerves) VALUES (_id,uid,(_session->>'date')::date,_session->>'type',_session->'activities',(_session->>'totalDuration')::integer,_session->>'notes',_session->>'feeling',_session->>'energy',(_session->>'nerves')::integer);
 FOR j IN SELECT value FROM jsonb_array_elements(_jumps) LOOP
  INSERT INTO public.jump_attempts(user_id,date,jump_type,level,landed,quality,training_session_id) SELECT uid,(_session->>'date')::date,j->>'jumpType',j->>'level',i <= (j->>'clean')::integer,NULL,_id FROM generate_series(1,(j->>'attempts')::integer) i;
 END LOOP;
 UPDATE public.profiles SET onboarding_training=false WHERE user_id=uid AND onboarding_training;
 RETURN _id;
END $$;
REVOKE ALL ON FUNCTION public.save_training_with_jumps(uuid,jsonb,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_training_with_jumps(uuid,jsonb,jsonb) TO authenticated;