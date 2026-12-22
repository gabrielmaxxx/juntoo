ALTER POLICY "Staff can read deletion receipts" ON public.deletion_audit USING ((SELECT public.is_staff((SELECT auth.uid()))));
DO $tests$
DECLARE v_user uuid; v_penalty uuid; v_report uuid; v_denied boolean; v_audit uuid;
BEGIN
 SELECT user_id INTO v_user FROM public.profiles WHERE NOT public.is_staff(user_id) AND NOT public.is_user_blocked(user_id) LIMIT 1;
 IF v_user IS NULL THEN RAISE EXCEPTION 'Conta comum necessária para o teste'; END IF;
 BEGIN
   INSERT INTO public.user_penalties(user_id,moderator_id,penalty_type,reason,reputation_impact,duration_days,expires_at)
   VALUES(v_user,v_user,'warning','Teste transacional de revogação',0,1,now()+interval '1 day') RETURNING id INTO v_penalty;
   PERFORM public.revoke_penalty(v_penalty,v_user);
   IF NOT EXISTS(SELECT 1 FROM public.user_penalties WHERE id=v_penalty AND NOT is_active AND revoked_at=now()) THEN RAISE EXCEPTION 'Revogação sem data'; END IF;
   INSERT INTO public.deletion_audit(user_hash) VALUES(repeat('b',64)) RETURNING id INTO v_audit;
   PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',v_user,'role','authenticated')::text,true);
   EXECUTE 'SET LOCAL ROLE authenticated';
   IF EXISTS(SELECT 1 FROM public.deletion_audit WHERE id=v_audit) THEN RAISE EXCEPTION 'Usuário comum leu comprovante'; END IF;
   v_denied:=false;
   BEGIN
     INSERT INTO public.reports(reporter_user_id,category,description,legal_hold) VALUES(v_user,'other','Teste transacional',true);
   EXCEPTION WHEN insufficient_privilege THEN v_denied:=true; END;
   IF NOT v_denied THEN RAISE EXCEPTION 'Usuário comum criou trava legal'; END IF;
   INSERT INTO public.reports(reporter_user_id,category,description) VALUES(v_user,'other','Teste transacional') RETURNING id INTO v_report;
   v_denied:=false;
   BEGIN UPDATE public.reports SET legal_hold=true WHERE id=v_report; EXCEPTION WHEN insufficient_privilege THEN v_denied:=true; END;
   IF EXISTS(SELECT 1 FROM public.reports WHERE id=v_report AND legal_hold) THEN RAISE EXCEPTION 'Usuário comum alterou trava legal'; END IF;
   RAISE EXCEPTION USING ERRCODE='ZX002',MESSAGE='rollback_all_test_data';
 EXCEPTION WHEN SQLSTATE 'ZX002' THEN NULL;
 END;
END $tests$;