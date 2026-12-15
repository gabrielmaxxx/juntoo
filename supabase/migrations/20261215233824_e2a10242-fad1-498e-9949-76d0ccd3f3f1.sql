-- Only the two selected findings: conversation creation and review visibility.
DROP POLICY IF EXISTS "Authenticated users can create conversations" ON public.conversations;
REVOKE INSERT ON public.conversations FROM PUBLIC, anon, authenticated;
-- find_or_create_conversation is the existing authenticated, participant-validating
-- SECURITY DEFINER entry point, so its atomic creation path is unaffected.

DROP POLICY IF EXISTS "Anyone can view reviews" ON public.user_reviews;
CREATE POLICY "Users can view authorized reviews"
ON public.user_reviews FOR SELECT TO authenticated
USING (
  (SELECT auth.uid()) = reviewer_user_id
  OR (SELECT auth.uid()) = reviewed_user_id
  OR public.is_staff((SELECT auth.uid()))
  OR (
    public.is_profile_public(reviewer_user_id)
    AND public.is_profile_public(reviewed_user_id)
    AND EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = user_reviews.event_id AND e.is_private = false
    )
  )
);

-- Regression assertions run against the actual installed policy, not a copy.
DO $tests$
DECLARE
  predicate text;
  allowed boolean;
  previous_sub text := current_setting('request.jwt.claim.sub', true);
  caller uuid := 'b8b8b8b8-1111-4111-8111-111111111111';
  other_person uuid := 'b8b8b8b8-2222-4222-8222-222222222222';
  third_person uuid := 'b8b8b8b8-3333-4333-8333-333333333333';
  missing_event uuid := 'b8b8b8b8-4444-4444-8444-444444444444';
BEGIN
  IF has_table_privilege('authenticated', 'public.conversations', 'INSERT')
     OR has_table_privilege('anon', 'public.conversations', 'INSERT') THEN
    RAISE EXCEPTION 'Regression: direct conversation creation is still permitted';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.find_or_create_conversation(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Regression: the validated conversation flow is inaccessible';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE oid = 'public.find_or_create_conversation(uuid)'::regprocedure AND prosecdef) THEN
    RAISE EXCEPTION 'Regression: validated conversation creation cannot bypass the direct insertion restriction';
  END IF;

  SELECT pg_get_expr(polqual, polrelid) INTO predicate
    FROM pg_policy WHERE polrelid = 'public.user_reviews'::regclass
      AND polname = 'Users can view authorized reviews';
  IF predicate IS NULL THEN RAISE EXCEPTION 'Regression: review visibility policy is missing'; END IF;
  IF EXISTS (SELECT 1 FROM public.events WHERE id = missing_event)
     OR EXISTS (SELECT 1 FROM public.user_roles WHERE user_id IN (caller, other_person, third_person)) THEN
    RAISE EXCEPTION 'Regression: reserved test identities are already in use';
  END IF;

  PERFORM set_config('request.jwt.claim.sub', caller::text, true);
  EXECUTE format('SELECT COALESCE((%s), false) FROM (VALUES ($1::uuid, $2::uuid, $3::uuid)) AS user_reviews(reviewer_user_id, reviewed_user_id, event_id)', predicate)
    INTO allowed USING caller, other_person, missing_event;
  IF NOT allowed THEN RAISE EXCEPTION 'Regression: reviewer cannot read own review'; END IF;
  EXECUTE format('SELECT COALESCE((%s), false) FROM (VALUES ($1::uuid, $2::uuid, $3::uuid)) AS user_reviews(reviewer_user_id, reviewed_user_id, event_id)', predicate)
    INTO allowed USING other_person, caller, missing_event;
  IF NOT allowed THEN RAISE EXCEPTION 'Regression: reviewed user cannot read own review'; END IF;
  EXECUTE format('SELECT COALESCE((%s), false) FROM (VALUES ($1::uuid, $2::uuid, $3::uuid)) AS user_reviews(reviewer_user_id, reviewed_user_id, event_id)', predicate)
    INTO allowed USING other_person, third_person, missing_event;
  IF allowed THEN RAISE EXCEPTION 'Regression: unrelated user can read a nonpublic review'; END IF;
  PERFORM set_config('request.jwt.claim.sub', COALESCE(previous_sub, ''), true);
END;
$tests$;