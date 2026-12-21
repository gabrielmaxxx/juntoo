UPDATE public.profile_private SET suspended_reason = NULL, suspended_at = NULL WHERE user_id = 'a86b3fe0-ad60-453f-9f12-31f93a853048'::uuid AND suspended_reason = 'idade_nao_confirmada' AND birth_date IS NULL AND suspended_at IS NULL;

DO $tests$
DECLARE
  v_owner uuid;
  v_other uuid;
  v_staff uuid;
  v_rows integer;
  v_meta jsonb;
  v_before jsonb;
  v_after jsonb;
BEGIN
  SELECT p.user_id INTO v_owner FROM public.profiles p WHERE NOT public.is_staff(p.user_id) ORDER BY p.user_id LIMIT 1;
  SELECT p.user_id INTO v_other FROM public.profiles p WHERE p.user_id <> v_owner AND NOT public.is_staff(p.user_id) ORDER BY p.user_id LIMIT 1;
  SELECT p.user_id INTO v_staff FROM public.profiles p WHERE public.is_staff(p.user_id) ORDER BY p.user_id LIMIT 1;
  IF v_owner IS NULL OR v_other IS NULL THEN RAISE EXCEPTION 'Two non-staff users are required'; END IF;
  SELECT jsonb_agg(to_jsonb(pp) ORDER BY user_id) INTO v_before FROM public.profile_private pp;

  BEGIN
    SET LOCAL ROLE authenticated;
    PERFORM set_config('request.jwt.claims', json_build_object('sub',v_owner,'role','authenticated')::text,true);
    SELECT COUNT(*) INTO v_rows FROM public.profile_private WHERE user_id=v_other;
    IF v_rows <> 0 THEN RAISE EXCEPTION 'PRIVATE_DATA_LEAK'; END IF;
    UPDATE public.profile_private SET birth_date = (CURRENT_DATE - interval '17 years')::date WHERE user_id = v_other;
    GET DIAGNOSTICS v_rows = ROW_COUNT;
    IF v_rows <> 0 THEN RAISE EXCEPTION 'OTHER_USER_UPDATE_ALLOWED'; END IF;
    BEGIN
      UPDATE public.profile_private SET suspended_reason = 'forged' WHERE user_id=v_owner;
      RAISE EXCEPTION 'PROTECTED_REASON_UPDATE_ALLOWED';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN
      UPDATE public.profile_private SET suspended_at = now() WHERE user_id=v_owner;
      RAISE EXCEPTION 'PROTECTED_TIMESTAMP_UPDATE_ALLOWED';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN
      PERFORM public.set_profile_suspension(v_other,'forged');
      RAISE EXCEPTION 'NON_STAFF_RPC_ALLOWED';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;

    UPDATE public.profile_private SET birth_date=(CURRENT_DATE - interval '17 years')::date WHERE user_id=v_owner;
    SELECT COUNT(*) INTO v_rows FROM public.profile_private WHERE user_id=v_owner AND suspended_reason='idade_nao_confirmada' AND suspended_at IS NOT NULL;
    IF v_rows <> 1 OR NOT public.is_user_blocked(v_owner) THEN RAISE EXCEPTION 'UNDERAGE_SUSPENSION_FAILED'; END IF;

    BEGIN
      INSERT INTO public.events(title,category,location,date,time,created_by)
      VALUES ('Teste transacional de conta bloqueada','esportes','Local de teste',CURRENT_DATE + 30,'18:00',v_owner);
      RAISE EXCEPTION 'BLOCKED_USER_CREATED_EVENT';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    RESET ROLE;
    SELECT metadata INTO v_meta FROM public.moderation_logs WHERE target_id=v_owner::text AND action='auto_suspend_underage' ORDER BY created_at DESC LIMIT 1;
    IF v_meta IS DISTINCT FROM jsonb_build_object('calculated_age',17,'protocol','capitulo_12') THEN RAISE EXCEPTION 'INVALID_AGE_LOG'; END IF;

    SET LOCAL ROLE authenticated;
    PERFORM set_config('request.jwt.claims', json_build_object('sub',v_owner,'role','authenticated')::text,true);
    UPDATE public.profile_private SET birth_date=(CURRENT_DATE - interval '18 years')::date WHERE user_id=v_owner;
    SELECT COUNT(*) INTO v_rows FROM public.profile_private WHERE user_id=v_owner AND suspended_reason IS NULL AND suspended_at IS NULL;
    IF v_rows <> 1 THEN RAISE EXCEPTION 'ADULT_AGE_UPDATE_FAILED'; END IF;
    RESET ROLE;

    DELETE FROM public.profile_private WHERE user_id=v_owner;
    SET LOCAL ROLE authenticated;
    PERFORM set_config('request.jwt.claims', json_build_object('sub',v_owner,'role','authenticated')::text,true);
    BEGIN
      INSERT INTO public.profile_private(user_id,birth_date,suspended_reason) VALUES(v_owner,NULL,'forged');
      RAISE EXCEPTION 'PROTECTED_INSERT_ALLOWED';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    INSERT INTO public.profile_private(user_id,birth_date) VALUES(v_owner,(CURRENT_DATE - interval '17 years')::date);
    SELECT COUNT(*) INTO v_rows FROM public.profile_private WHERE user_id=v_owner AND suspended_reason='idade_nao_confirmada';
    IF v_rows <> 1 THEN RAISE EXCEPTION 'UNDERAGE_INSERT_FAILED'; END IF;
    RESET ROLE;

    IF v_staff IS NOT NULL THEN
      SET LOCAL ROLE authenticated;
      PERFORM set_config('request.jwt.claims', json_build_object('sub',v_staff,'role','authenticated')::text,true);
      SELECT COUNT(*) INTO v_rows FROM public.profile_private WHERE user_id=v_owner;
      IF v_rows <> 1 THEN RAISE EXCEPTION 'STAFF_READ_FAILED'; END IF;
      PERFORM public.set_profile_suspension(v_owner,'Revisão de teste');
      SELECT COUNT(*) INTO v_rows FROM public.profile_private WHERE user_id=v_owner AND suspended_reason='Revisão de teste';
      IF v_rows <> 1 THEN RAISE EXCEPTION 'STAFF_SUSPENSION_FAILED'; END IF;
      RESET ROLE;
    END IF;
    RAISE EXCEPTION 'rollback successful regression changes' USING ERRCODE='ZX001';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
  END;

  SELECT jsonb_agg(to_jsonb(pp) ORDER BY user_id) INTO v_after FROM public.profile_private pp;
  IF v_before IS DISTINCT FROM v_after THEN RAISE EXCEPTION 'TEST_CHANGED_REAL_DATA'; END IF;
  IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name IN ('birth_date','suspended_reason','suspended_at')) THEN RAISE EXCEPTION 'SENSITIVE_COLUMNS_REMAIN'; END IF;
END;
$tests$;