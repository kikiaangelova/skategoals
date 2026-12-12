DROP POLICY IF EXISTS "See own participation" ON public.community_challenge_participants;
CREATE POLICY "See own participation" ON public.community_challenge_participants
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id AND public.community_can_participate(auth.uid()));