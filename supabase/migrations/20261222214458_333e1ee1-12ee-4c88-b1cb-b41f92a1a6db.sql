CREATE TABLE public.deletion_audit (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_hash text NOT NULL UNIQUE,
 requested_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz,
 status text NOT NULL DEFAULT 'pending', legal_hold boolean NOT NULL DEFAULT false
);
REVOKE ALL ON public.deletion_audit FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.deletion_audit TO authenticated;
GRANT ALL ON public.deletion_audit TO service_role;
ALTER TABLE public.deletion_audit ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff can read deletion receipts" ON public.deletion_audit FOR SELECT TO authenticated USING ((SELECT public.is_staff(auth.uid())));
CREATE INDEX deletion_audit_completed_at_idx ON public.deletion_audit(completed_at) WHERE status='completed';
ALTER TABLE public.reports ADD COLUMN legal_hold boolean NOT NULL DEFAULT false;
ALTER TABLE public.user_penalties ADD COLUMN legal_hold boolean NOT NULL DEFAULT false, ADD COLUMN revoked_at timestamptz;
ALTER TABLE public.user_restrictions ADD COLUMN legal_hold boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.guard_legal_hold() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_staff boolean := COALESCE(public.is_staff(auth.uid()), false);
 v_service boolean := current_setting('role',true) NOT IN ('anon','authenticated') OR COALESCE(public.is_service_role(),false);
BEGIN
 IF TG_OP='DELETE' THEN
   IF OLD.legal_hold THEN RAISE EXCEPTION 'LEGAL_HOLD: Registro protegido por ordem legal; libere a trava antes do descarte.' USING ERRCODE='42501'; END IF;
   RETURN OLD;
 END IF;
 IF NOT (v_staff OR v_service) THEN
   IF (TG_OP='INSERT' AND NEW.legal_hold) OR (TG_OP='UPDATE' AND NEW.legal_hold IS DISTINCT FROM OLD.legal_hold) THEN
     RAISE EXCEPTION 'Somente a moderação pode alterar a trava legal.' USING ERRCODE='42501';
   END IF;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_legal_hold() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER guard_reports_legal_hold BEFORE INSERT OR UPDATE OR DELETE ON public.reports FOR EACH ROW EXECUTE FUNCTION public.guard_legal_hold();
CREATE TRIGGER guard_penalties_legal_hold BEFORE INSERT OR UPDATE OR DELETE ON public.user_penalties FOR EACH ROW EXECUTE FUNCTION public.guard_legal_hold();
CREATE TRIGGER guard_restrictions_legal_hold BEFORE INSERT OR UPDATE OR DELETE ON public.user_restrictions FOR EACH ROW EXECUTE FUNCTION public.guard_legal_hold();
CREATE TRIGGER guard_audit_legal_hold BEFORE INSERT OR UPDATE OR DELETE ON public.deletion_audit FOR EACH ROW EXECUTE FUNCTION public.guard_legal_hold();
CREATE OR REPLACE FUNCTION public.validate_deletion_audit() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF NEW.user_hash !~ '^[0-9a-f]{64}$' OR NEW.status NOT IN ('pending','processing','failed','completed') THEN RAISE EXCEPTION 'Comprovante de exclusão inválido'; END IF;
 IF (NEW.status='completed') IS DISTINCT FROM (NEW.completed_at IS NOT NULL) THEN RAISE EXCEPTION 'A conclusão exige data e status de conclusão consistentes'; END IF;
 IF TG_OP='UPDATE' AND (NEW.user_hash IS DISTINCT FROM OLD.user_hash OR NEW.requested_at IS DISTINCT FROM OLD.requested_at) THEN RAISE EXCEPTION 'Identificador e data do pedido são imutáveis'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.validate_deletion_audit() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER validate_deletion_audit BEFORE INSERT OR UPDATE ON public.deletion_audit FOR EACH ROW EXECUTE FUNCTION public.validate_deletion_audit();
CREATE OR REPLACE FUNCTION public.retention_deadline(p_kind text,p_ended_at timestamptz,p_legal_hold boolean DEFAULT false) RETURNS timestamptz LANGUAGE plpgsql IMMUTABLE SET search_path=public SET timezone='UTC' AS $$
DECLARE v_period interval;
BEGIN
 v_period := CASE p_kind WHEN 'ban' THEN interval '5 years' WHEN 'serious_report' THEN interval '5 years' WHEN 'dismissed_report' THEN interval '6 months' WHEN 'light_penalty' THEN interval '12 months' WHEN 'evidence' THEN interval '90 days' WHEN 'deletion_receipt' THEN interval '5 years' ELSE NULL END;
 IF v_period IS NULL THEN RAISE EXCEPTION 'Categoria sem prazo aprovado; retenção fiscal não está ativada'; END IF;
 IF COALESCE(p_legal_hold,false) OR p_ended_at IS NULL THEN RETURN NULL; END IF;
 RETURN p_ended_at + v_period;
END $$;
REVOKE ALL ON FUNCTION public.retention_deadline(text,timestamptz,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.retention_deadline(text,timestamptz,boolean) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.revoke_penalty(p_penalty_id uuid,p_moderator_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_penalty RECORD;
BEGIN
 IF auth.uid() IS NOT NULL THEN
   IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Permissão negada' USING ERRCODE='42501'; END IF;
   p_moderator_id := auth.uid();
 END IF;
 SELECT * INTO v_penalty FROM user_penalties WHERE id=p_penalty_id AND is_active=true FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Penalty not found or already revoked'; END IF;
 UPDATE user_penalties SET is_active=false,revoked_at=now() WHERE id=p_penalty_id;
 IF COALESCE(v_penalty.reputation_impact,0) != 0 THEN
   INSERT INTO user_trust_score_overrides(user_id,moderator_id,delta,reason) VALUES(v_penalty.user_id,p_moderator_id,ABS(v_penalty.reputation_impact)*10,'Punição revogada: '||v_penalty.reason);
   INSERT INTO user_reputation_log(user_id,change_amount,reason,moderator_id) VALUES(v_penalty.user_id,ABS(v_penalty.reputation_impact),'Punição revogada: '||v_penalty.reason,p_moderator_id);
   PERFORM public.refresh_user_trust_score(v_penalty.user_id);
 END IF;
 IF v_penalty.penalty_type IN ('suspension','ban') THEN
   UPDATE user_restrictions SET is_active=false WHERE user_id=v_penalty.user_id AND restriction_type='restricted' AND is_active=true;
 END IF;
 IF v_penalty.penalty_type='feature_block' AND v_penalty.blocked_feature IS NOT NULL THEN
   UPDATE user_restrictions SET is_active=false WHERE user_id=v_penalty.user_id AND restriction_type='feature_block_'||v_penalty.blocked_feature AND is_active=true;
 END IF;
 INSERT INTO moderation_logs(admin_id,action,target_type,target_id,reason) VALUES(p_moderator_id,'revoke_penalty','user',v_penalty.user_id::text,v_penalty.reason);
END $$;
DO $regression$
DECLARE v_id uuid; v_denied boolean;
BEGIN
 IF public.retention_deadline('ban','2026-12-22 21:37Z') <> '2031-12-22 21:37Z'::timestamptz THEN RAISE EXCEPTION 'Prazo de banimento incorreto'; END IF;
 IF public.retention_deadline('serious_report','2026-12-22 21:37Z') <> '2031-12-22 21:37Z'::timestamptz THEN RAISE EXCEPTION 'Prazo de denúncia grave incorreto'; END IF;
 IF public.retention_deadline('dismissed_report','2026-12-22 21:37Z') <> '2027-06-22 21:37Z'::timestamptz THEN RAISE EXCEPTION 'Prazo de arquivamento incorreto'; END IF;
 IF public.retention_deadline('light_penalty','2026-12-22 21:37Z') <> '2027-12-22 21:37Z'::timestamptz THEN RAISE EXCEPTION 'Prazo de penalidade leve incorreto'; END IF;
 IF public.retention_deadline('evidence','2026-12-22 21:37Z') <> '2027-03-22 21:37Z'::timestamptz THEN RAISE EXCEPTION 'Prazo de evidência incorreto'; END IF;
 IF public.retention_deadline('deletion_receipt','2026-12-22 21:37Z') <> '2031-12-22 21:37Z'::timestamptz THEN RAISE EXCEPTION 'Prazo de comprovante incorreto'; END IF;
 IF public.retention_deadline('ban','2026-12-22 21:37Z',true) IS NOT NULL OR public.retention_deadline('light_penalty',NULL) IS NOT NULL THEN RAISE EXCEPTION 'Descarte de caso protegido ou sem marco'; END IF;
 v_denied:=false;
 BEGIN PERFORM public.retention_deadline('fiscal',now()); EXCEPTION WHEN raise_exception THEN v_denied:=true; END;
 IF NOT v_denied THEN RAISE EXCEPTION 'Retenção fiscal indevidamente ativada'; END IF;
 IF has_table_privilege('anon','public.deletion_audit','SELECT') OR has_table_privilege('authenticated','public.deletion_audit','INSERT') OR has_table_privilege('authenticated','public.deletion_audit','UPDATE') THEN RAISE EXCEPTION 'Auditoria exposta'; END IF;
 BEGIN
   INSERT INTO public.deletion_audit(user_hash,legal_hold) VALUES(repeat('a',64),true) RETURNING id INTO v_id;
   v_denied:=false;
   BEGIN DELETE FROM public.deletion_audit WHERE id=v_id; EXCEPTION WHEN insufficient_privilege THEN v_denied:=true; END;
   IF NOT v_denied THEN RAISE EXCEPTION 'legal_hold não impediu descarte'; END IF;
   RAISE EXCEPTION USING ERRCODE='ZX001', MESSAGE='rollback_fixture';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
 END;
END $regression$;