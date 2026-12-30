-- Run only against an isolated PostgreSQL test database with the app migration applied.
SET ROLE authenticated;
SELECT set_config('test.uid','11111111-1111-4111-8111-111111111111',false);
INSERT INTO profiles(user_id,skating_category,onboarding_training,context_invitation_pending) VALUES(auth.uid(),'adult',true,true);
DO $$
DECLARE payload jsonb := '{"date":"2026-12-30","type":"on-ice","activities":[{"id":"a","name":"Jump technique","duration":0,"completed":true}],"totalDuration":60,"nerves":6}'; jumps jsonb := '[{"jumpType":"axel","level":"double","attempts":8,"clean":3}]'; sid uuid := '22222222-2222-4222-8222-222222222222'; BEGIN
 PERFORM save_training_with_jumps(sid,payload,jumps);
 PERFORM save_training_with_jumps(sid,payload,jumps);
 IF (SELECT count(*) FROM training_sessions WHERE id=sid)<>1 OR (SELECT count(*) FROM jump_attempts WHERE training_session_id=sid)<>8 OR (SELECT count(*) FROM jump_attempts WHERE training_session_id=sid AND landed)<>3 OR EXISTS(SELECT 1 FROM jump_attempts WHERE training_session_id=sid AND quality IS NOT NULL) THEN RAISE EXCEPTION 'atomic retry counts failed'; END IF;
 IF (SELECT nerves FROM training_sessions WHERE id=sid)<>6 OR EXISTS(SELECT 1 FROM profiles WHERE onboarding_training) THEN RAISE EXCEPTION 'nerves and onboarding failed'; END IF;
 BEGIN PERFORM save_training_with_jumps(sid,payload || '{"nerves":7}',jumps); RAISE EXCEPTION 'changed retry accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'retry_payload_changed' THEN RAISE; END IF; END;
 PERFORM save_training_with_jumps('33333333-3333-4333-8333-333333333333',payload - 'nerves','[]');
 IF (SELECT nerves FROM training_sessions WHERE id='33333333-3333-4333-8333-333333333333') IS NOT NULL THEN RAISE EXCEPTION 'optional nerves failed'; END IF;
 BEGIN PERFORM save_training_with_jumps(gen_random_uuid(),payload,'[{"jumpType":"axel","level":"double","attempts":51,"clean":3}]'); RAISE EXCEPTION 'over limit accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'invalid_jumps' THEN RAISE; END IF; END;
 BEGIN PERFORM save_training_with_jumps(gen_random_uuid(),payload,'[{"jumpType":"axel","level":"double","attempts":3,"clean":4}]'); RAISE EXCEPTION 'invalid clean accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'invalid_jumps' THEN RAISE; END IF; END;
 BEGIN PERFORM save_training_with_jumps(gen_random_uuid(),payload || '{"nerves":11}','[]'); RAISE EXCEPTION 'invalid nerves accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'invalid_nerves' THEN RAISE; END IF; END;
 IF (SELECT count(*) FROM training_sessions)<>2 THEN RAISE EXCEPTION 'invalid saves left rows'; END IF;
END $$;
RESET ROLE;
CREATE FUNCTION fail_jump_test() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'simulated_jump_failure'; END $$;
CREATE TRIGGER fail_jump BEFORE INSERT ON jump_attempts FOR EACH ROW EXECUTE FUNCTION fail_jump_test();
SET ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM save_training_with_jumps('44444444-4444-4444-8444-444444444444','{"date":"2026-12-30","type":"on-ice","activities":[{}],"totalDuration":60}','[{"jumpType":"axel","level":"double","attempts":1,"clean":1}]'); RAISE EXCEPTION 'jump failure not raised'; EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'simulated_jump_failure' THEN RAISE; END IF; END;
 IF EXISTS(SELECT 1 FROM training_sessions WHERE id='44444444-4444-4444-8444-444444444444') THEN RAISE EXCEPTION 'partial training remained'; END IF;
END $$;
RESET ROLE;
DROP TRIGGER fail_jump ON jump_attempts;
SET ROLE authenticated;
SELECT set_config('test.uid','55555555-5555-4555-8555-555555555555',false);
DO $$ BEGIN IF EXISTS(SELECT 1 FROM training_sessions) OR EXISTS(SELECT 1 FROM jump_attempts) THEN RAISE EXCEPTION 'other owner visible'; END IF; END $$;
SELECT set_config('test.uid','',false);
DO $$ BEGIN
 BEGIN PERFORM save_training_with_jumps(gen_random_uuid(),'{}','[]'); RAISE EXCEPTION 'unsigned caller accepted'; EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'authentication_required' THEN RAISE; END IF; END;
END $$;
RESET ROLE;
DO $$ BEGIN IF has_function_privilege('anon','public.save_training_with_jumps(uuid,jsonb,jsonb)','EXECUTE') THEN RAISE EXCEPTION 'anon granted'; END IF; END $$;
SELECT 'atomic save, rollback, retries, nerves, adult and owner isolation passed' AS result;
