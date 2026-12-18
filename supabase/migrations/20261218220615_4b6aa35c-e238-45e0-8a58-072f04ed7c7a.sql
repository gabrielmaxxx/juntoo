DO $tests$
DECLARE
  v_user_id uuid;
  v_event_id uuid;
  v_review_id uuid;
  v_count bigint;
BEGIN
  SELECT ep.user_id, er.event_id, er.id
  INTO v_user_id, v_event_id, v_review_id
  FROM public.event_reviews er
  JOIN public.events e ON e.id = er.event_id
  JOIN public.event_participants ep ON ep.event_id = e.id
  WHERE e.is_private = false
  LIMIT 1;

  IF v_review_id IS NULL THEN
    RAISE EXCEPTION 'Não há avaliação de evento público com participante para o teste';
  END IF;

  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  PERFORM set_config('request.jwt.claim.sub', '', true);
  EXECUTE 'SET LOCAL ROLE anon';
  SELECT count(*) INTO v_count FROM public.profiles;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'Visitante anônimo ainda lê perfis';
  END IF;
  SELECT count(*) INTO v_count FROM public.event_reviews;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'Visitante anônimo ainda lê avaliações';
  END IF;
  EXECUTE 'RESET ROLE';

  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_id, 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', v_user_id::text, true);
  EXECUTE 'SET LOCAL ROLE authenticated';
  IF auth.uid() IS DISTINCT FROM v_user_id THEN
    RAISE EXCEPTION 'A identidade autenticada de teste não foi aplicada';
  END IF;
  SELECT count(*) INTO v_count FROM public.event_reviews WHERE id = v_review_id AND event_id = v_event_id;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'Participante autenticado não consegue ler avaliação pública';
  END IF;
  EXECUTE 'RESET ROLE';
  PERFORM set_config('request.jwt.claims', '{}', true);
  PERFORM set_config('request.jwt.claim.sub', '', true);
END
$tests$;