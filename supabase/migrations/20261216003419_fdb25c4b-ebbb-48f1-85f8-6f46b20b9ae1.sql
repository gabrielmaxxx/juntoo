DROP POLICY IF EXISTS "Public profiles are viewable by anyone" ON public.profiles;

DROP POLICY IF EXISTS "Anyone can view event reviews" ON public.event_reviews;

CREATE POLICY "Authenticated can view reviews of accessible events"
ON public.event_reviews FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR public.is_staff(auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.events e
    WHERE e.id = event_reviews.event_id
      AND (e.is_private = false OR e.created_by = auth.uid() OR public.is_event_participant(e.id, auth.uid()))
  )
);

DO $tests$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'Public profiles are viewable by anyone'
  ) THEN
    RAISE EXCEPTION 'A policy anônima de profiles ainda existe';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'event_reviews'
      AND policyname = 'Anyone can view event reviews'
  ) THEN
    RAISE EXCEPTION 'A policy pública de event_reviews ainda existe';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'event_reviews'
      AND policyname = 'Authenticated can view reviews of accessible events'
      AND cmd = 'SELECT'
      AND roles = ARRAY['authenticated']::name[]
      AND qual LIKE '%is_event_participant%'
  ) THEN
    RAISE EXCEPTION 'A policy autenticada de event_reviews não foi criada corretamente';
  END IF;
END
$tests$;