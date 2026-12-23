CREATE TABLE public.deletion_jobs(user_id uuid PRIMARY KEY,user_hash text NOT NULL,email_hash text NOT NULL,audit_id uuid NOT NULL REFERENCES public.deletion_audit(id),stage integer NOT NULL DEFAULT 0,lease_id uuid,lease_until timestamptz,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
REVOKE ALL ON public.deletion_jobs FROM PUBLIC,anon,authenticated; GRANT ALL ON public.deletion_jobs TO service_role; ALTER TABLE public.deletion_jobs ENABLE ROW LEVEL SECURITY; CREATE INDEX deletion_jobs_audit_id_idx ON public.deletion_jobs(audit_id);
CREATE TABLE public.retained_safety_records(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),source_id uuid NOT NULL,subject_hash text NOT NULL,category text NOT NULL,decided_at timestamptz,decision text NOT NULL,expires_at timestamptz,legal_hold boolean NOT NULL DEFAULT false,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(source_id,subject_hash));
REVOKE ALL ON public.retained_safety_records FROM PUBLIC,anon,authenticated; GRANT SELECT ON public.retained_safety_records TO authenticated; GRANT ALL ON public.retained_safety_records TO service_role; ALTER TABLE public.retained_safety_records ENABLE ROW LEVEL SECURITY; CREATE POLICY "Staff reads minimal retained cases" ON public.retained_safety_records FOR SELECT TO authenticated USING ((SELECT public.is_staff((SELECT auth.uid())))); CREATE INDEX retained_safety_expiry_idx ON public.retained_safety_records(expires_at); CREATE INDEX retained_safety_hash_idx ON public.retained_safety_records(subject_hash);
CREATE TABLE public.retained_evidence(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),case_id uuid NOT NULL REFERENCES public.retained_safety_records(id) ON DELETE CASCADE,content_text text,source_path text,object_path text,expires_at timestamptz,legal_hold boolean NOT NULL DEFAULT false,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(case_id));
REVOKE ALL ON public.retained_evidence FROM PUBLIC,anon,authenticated; GRANT SELECT ON public.retained_evidence TO authenticated; GRANT ALL ON public.retained_evidence TO service_role; ALTER TABLE public.retained_evidence ENABLE ROW LEVEL SECURITY; CREATE POLICY "Staff reads temporary evidence" ON public.retained_evidence FOR SELECT TO authenticated USING ((SELECT public.is_staff((SELECT auth.uid())))); CREATE INDEX retained_evidence_expiry_idx ON public.retained_evidence(expires_at);
CREATE TRIGGER retained_cases_legal_hold BEFORE INSERT OR UPDATE OR DELETE ON public.retained_safety_records FOR EACH ROW EXECUTE FUNCTION public.guard_legal_hold(); CREATE TRIGGER retained_evidence_legal_hold BEFORE INSERT OR UPDATE OR DELETE ON public.retained_evidence FOR EACH ROW EXECUTE FUNCTION public.guard_legal_hold();
CREATE TRIGGER deletion_jobs_updated BEFORE UPDATE ON public.deletion_jobs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column(); CREATE TRIGGER retained_cases_updated BEFORE UPDATE ON public.retained_safety_records FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column(); CREATE TRIGGER retained_evidence_updated BEFORE UPDATE ON public.retained_evidence FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE POLICY "Only staff reads retained objects" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='retention-evidence' AND (SELECT public.is_staff((SELECT auth.uid()))));
CREATE OR REPLACE FUNCTION public.is_deletion_pending(p_user uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.deletion_jobs WHERE user_id=p_user) $$;
REVOKE ALL ON FUNCTION public.is_deletion_pending(uuid) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.is_deletion_pending(uuid) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.is_user_blocked(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT public.is_deletion_pending(_uid) OR EXISTS(SELECT 1 FROM public.profile_private WHERE user_id=_uid AND suspended_reason IS NOT NULL) OR EXISTS(SELECT 1 FROM public.user_restrictions WHERE user_id=_uid AND is_active AND restriction_type='restricted' AND (expires_at IS NULL OR expires_at>now())) $$;
DO $freeze$ DECLARE t record; BEGIN
 FOR t IN SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r' AND c.relrowsecurity LOOP
 EXECUTE format('CREATE POLICY deletion_freeze_insert ON public.%I AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (NOT (SELECT public.is_deletion_pending((SELECT auth.uid()))))',t.relname);
 EXECUTE format('CREATE POLICY deletion_freeze_update ON public.%I AS RESTRICTIVE FOR UPDATE TO authenticated USING (NOT (SELECT public.is_deletion_pending((SELECT auth.uid())))) WITH CHECK (NOT (SELECT public.is_deletion_pending((SELECT auth.uid()))))',t.relname);
 EXECUTE format('CREATE POLICY deletion_freeze_delete ON public.%I AS RESTRICTIVE FOR DELETE TO authenticated USING (NOT (SELECT public.is_deletion_pending((SELECT auth.uid()))))',t.relname);
 END LOOP;
END $freeze$;
CREATE POLICY deletion_freeze_storage_insert ON storage.objects AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (NOT (SELECT public.is_deletion_pending((SELECT auth.uid()))));
CREATE POLICY deletion_freeze_storage_update ON storage.objects AS RESTRICTIVE FOR UPDATE TO authenticated USING (NOT (SELECT public.is_deletion_pending((SELECT auth.uid())))) WITH CHECK (NOT (SELECT public.is_deletion_pending((SELECT auth.uid()))));
CREATE POLICY deletion_freeze_storage_delete ON storage.objects AS RESTRICTIVE FOR DELETE TO authenticated USING (NOT (SELECT public.is_deletion_pending((SELECT auth.uid()))));
CREATE POLICY marketplace_not_active ON public.marketplace_orders AS RESTRICTIVE FOR ALL TO authenticated USING(false) WITH CHECK(false);
CREATE POLICY marketplace_products_not_active ON public.marketplace_products AS RESTRICTIVE FOR ALL TO authenticated USING(false) WITH CHECK(false);
ALTER TABLE public.communities DROP CONSTRAINT communities_creator_id_fkey;
COMMENT ON COLUMN public.communities.creator_id IS 'Plain UUID; removed authors use the deletion sentinel without a fictitious auth account.';

CREATE OR REPLACE FUNCTION public.begin_user_deletion(p_user_id uuid,p_user_hash text,p_email_hash text,p_lease uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE j public.deletion_jobs; a uuid; r record; c uuid; ending timestamptz; deadline timestamptz; kind text;
BEGIN
 IF p_user_id IS NULL OR p_user_hash !~ '^[0-9a-f]{64}$' OR p_email_hash !~ '^[0-9a-f]{64}$' OR p_lease IS NULL THEN RAISE EXCEPTION 'Invalid deletion request'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id::text,0));
 IF EXISTS(SELECT 1 FROM public.deletion_audit WHERE user_hash=p_user_hash AND status='completed') THEN RETURN jsonb_build_object('completed',true); END IF;
 IF EXISTS(SELECT 1 FROM public.reports WHERE legal_hold AND (reporter_user_id=p_user_id OR reported_user_id=p_user_id OR reviewed_by=p_user_id OR reported_event_id IN (SELECT id FROM events WHERE created_by=p_user_id))) OR EXISTS(SELECT 1 FROM user_penalties WHERE legal_hold AND (user_id=p_user_id OR moderator_id=p_user_id)) OR EXISTS(SELECT 1 FROM user_restrictions WHERE legal_hold AND user_id=p_user_id) THEN RAISE EXCEPTION 'LEGAL_HOLD: Há registros protegidos por ordem legal. A moderação precisa revisar o pedido.'; END IF;
 INSERT INTO deletion_audit(user_hash,status) VALUES(p_user_hash,'processing') ON CONFLICT(user_hash) DO UPDATE SET status='processing',completed_at=NULL RETURNING id INTO a;
 INSERT INTO deletion_jobs(user_id,user_hash,email_hash,audit_id) VALUES(p_user_id,p_user_hash,p_email_hash,a) ON CONFLICT(user_id) DO NOTHING;
 SELECT * INTO j FROM deletion_jobs WHERE user_id=p_user_id FOR UPDATE;
 IF j.lease_until>now() THEN RAISE EXCEPTION 'DELETION_BUSY: Uma tentativa de exclusão ainda está em andamento.'; END IF;
 UPDATE deletion_jobs SET lease_id=p_lease,lease_until=now()+interval '10 minutes' WHERE user_id=p_user_id;
 IF j.stage=0 THEN
 FOR r IN SELECT * FROM reports WHERE reporter_user_id=p_user_id OR reported_user_id=p_user_id OR reported_message_id IN(SELECT id FROM direct_messages WHERE sender_id=p_user_id) LOOP
 ending:=CASE WHEN r.status IN('resolved','dismissed') THEN r.reviewed_at ELSE NULL END;
 IF r.status IN('resolved','dismissed') AND ending IS NULL THEN RAISE EXCEPTION 'RETENTION_DATE_REQUIRED: Uma denúncia encerrada não tem data de decisão.'; END IF;
 kind:=CASE WHEN r.status='dismissed' THEN 'dismissed_report' WHEN r.category IN('harassment','sexual_content','fraud','hate_speech','fake_profile','misleading_event','dangerous_event') THEN 'serious_report' ELSE NULL END;
 IF kind IS NOT NULL OR ending IS NULL THEN
 deadline:=CASE WHEN kind IS NULL THEN NULL ELSE public.retention_deadline(kind,ending) END;
 IF deadline IS NULL OR deadline>now() THEN
 INSERT INTO retained_safety_records(source_id,subject_hash,category,decided_at,decision,expires_at) VALUES(r.id,p_email_hash,r.category::text,ending,r.status::text,deadline) ON CONFLICT(source_id,subject_hash) DO NOTHING RETURNING id INTO c;
 IF c IS NULL THEN SELECT id INTO c FROM retained_safety_records WHERE source_id=r.id AND subject_hash=p_email_hash; END IF;
 IF ending IS NULL OR public.retention_deadline('evidence',ending)>now() THEN
 INSERT INTO retained_evidence(case_id,content_text,source_path,object_path,expires_at) VALUES(c,NULLIF(concat_ws(E'\n',r.description,(SELECT content FROM direct_messages WHERE id=r.reported_message_id AND sender_id=p_user_id)),''),r.evidence_image_url,CASE WHEN r.evidence_image_url IS NULL THEN NULL ELSE c::text||'/evidence' END,public.retention_deadline('evidence',ending)) ON CONFLICT(case_id) DO NOTHING;
 END IF;
 END IF;
 END IF;
 END LOOP;
 FOR r IN SELECT * FROM user_penalties WHERE user_id=p_user_id LOOP
 ending:=CASE WHEN r.penalty_type='ban' THEN COALESCE(r.revoked_at,r.created_at) ELSE COALESCE(r.revoked_at,r.expires_at,CASE WHEN r.penalty_type='warning' THEN r.created_at END) END;
 kind:=CASE WHEN r.penalty_type='ban' THEN 'ban' ELSE 'light_penalty' END; deadline:=public.retention_deadline(kind,ending);
 IF deadline IS NULL OR deadline>now() THEN INSERT INTO retained_safety_records(source_id,subject_hash,category,decided_at,decision,expires_at) VALUES(r.id,p_email_hash,r.penalty_type,ending,CASE WHEN r.revoked_at IS NOT NULL THEN 'revoked' WHEN r.is_active THEN 'applied' ELSE 'ended' END,deadline) ON CONFLICT(source_id,subject_hash) DO NOTHING; END IF;
 END LOOP;
 END IF;
 RETURN jsonb_build_object('completed',false,'stage',j.stage,'audit_id',a,'evidence',(SELECT COALESCE(jsonb_agg(jsonb_build_object('id',e.id,'source_path',e.source_path,'object_path',e.object_path)),'[]'::jsonb) FROM retained_evidence e JOIN retained_safety_records s ON s.id=e.case_id WHERE s.subject_hash=p_email_hash AND e.source_path IS NOT NULL));
END $$;
REVOKE ALL ON FUNCTION public.begin_user_deletion(uuid,text,text,uuid) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.begin_user_deletion(uuid,text,text,uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.delete_user_data(p_user_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s constant uuid:='00000000-0000-0000-0000-00000000dead'; j deletion_jobs; t text; col text; x record; found_person boolean;
BEGIN
 SELECT * INTO j FROM deletion_jobs WHERE user_id=p_user_id FOR UPDATE;
 IF NOT FOUND OR j.stage<1 THEN RAISE EXCEPTION 'Arquivos precisam ser tratados antes da transação de exclusão'; END IF;
 IF j.stage>=2 THEN RETURN; END IF;
 IF EXISTS(SELECT 1 FROM reports WHERE legal_hold AND (reporter_user_id=p_user_id OR reported_user_id=p_user_id OR reviewed_by=p_user_id)) OR EXISTS(SELECT 1 FROM user_penalties WHERE legal_hold AND (user_id=p_user_id OR moderator_id=p_user_id)) OR EXISTS(SELECT 1 FROM user_restrictions WHERE legal_hold AND user_id=p_user_id) THEN RAISE EXCEPTION 'LEGAL_HOLD'; END IF;
 UPDATE events SET cancelled_at=COALESCE(cancelled_at,now()),cancelled_by=s WHERE created_by=p_user_id AND (date+time) AT TIME ZONE 'America/Sao_Paulo'>now() AND cancelled_at IS NULL;
 INSERT INTO notifications(user_id,type,title,message,event_id) SELECT ep.user_id,'event_updated','Evento cancelado','O organizador encerrou a conta e este evento foi cancelado.',e.id FROM events e JOIN event_participants ep ON ep.event_id=e.id WHERE e.created_by=p_user_id AND e.cancelled_at IS NOT NULL AND (e.date+e.time) AT TIME ZONE 'America/Sao_Paulo'>now() AND ep.user_id<>p_user_id;
 UPDATE events SET created_by=s,description=NULL,image_url=NULL,private_code=NULL,cancelled_by=CASE WHEN cancelled_by=p_user_id THEN s ELSE cancelled_by END,is_sponsored=false,sponsor_tier=NULL,sponsor_expires_at=NULL WHERE created_by=p_user_id;
 UPDATE events SET cancelled_by=s WHERE cancelled_by=p_user_id;
 UPDATE communities SET creator_id=s,description=NULL,avatar_url=NULL,rules=NULL WHERE creator_id=p_user_id;
 UPDATE user_reviews SET reviewer_user_id=s,comment=NULL WHERE reviewer_user_id=p_user_id AND reviewed_user_id<>p_user_id;
 DELETE FROM user_reviews WHERE reviewed_user_id=p_user_id;
 DELETE FROM direct_messages WHERE sender_id=p_user_id;
 DELETE FROM conversation_participants WHERE user_id=p_user_id;
 DELETE FROM conversations c WHERE NOT EXISTS(SELECT 1 FROM conversation_participants cp WHERE cp.conversation_id=c.id);
 UPDATE activity_logs SET user_id=NULL,ip_address=NULL,metadata=NULL WHERE user_id=p_user_id;
 UPDATE moderation_logs SET admin_id=CASE WHEN admin_id=p_user_id THEN s ELSE admin_id END,target_id=CASE WHEN target_id=p_user_id::text THEN NULL ELSE target_id END,reason=NULL,metadata=NULL WHERE admin_id=p_user_id OR target_id=p_user_id::text OR metadata::text LIKE '%'||p_user_id::text||'%';
 UPDATE reports SET reporter_user_id=CASE WHEN reporter_user_id=p_user_id THEN s ELSE reporter_user_id END,reported_user_id=CASE WHEN reported_user_id=p_user_id THEN s ELSE reported_user_id END,reviewed_by=CASE WHEN reviewed_by=p_user_id THEN NULL ELSE reviewed_by END,description='',reviewer_notes=NULL,evidence_image_url=NULL,reported_message_id=NULL WHERE reporter_user_id=p_user_id OR reported_user_id=p_user_id OR reviewed_by=p_user_id OR reported_message_id IN(SELECT source_id FROM retained_safety_records WHERE subject_hash=j.email_hash);
 UPDATE user_penalties SET moderator_id=s,reason='' WHERE moderator_id=p_user_id AND user_id<>p_user_id;
 UPDATE user_reputation_log SET moderator_id=NULL,reason='' WHERE moderator_id=p_user_id AND user_id<>p_user_id;
 UPDATE user_trust_score_overrides SET moderator_id=s,reason='' WHERE moderator_id=p_user_id AND user_id<>p_user_id;
 UPDATE user_verifications SET reviewed_by=NULL,reviewer_notes=NULL WHERE reviewed_by=p_user_id;
 UPDATE business_verifications SET reviewed_by=NULL,reviewer_notes=NULL WHERE reviewed_by=p_user_id;
 UPDATE pinned_messages SET pinned_by=s WHERE pinned_by=p_user_id;
 UPDATE sponsored_events_log SET created_by=NULL,notes=NULL WHERE created_by=p_user_id;
 UPDATE partnership_leads SET created_by=NULL,notes=NULL WHERE created_by=p_user_id;
 FOREACH t IN ARRAY ARRAY['user_verifications','business_verifications','notification_preferences','privacy_preferences','notifications','push_subscriptions','availability','pinned_events','event_message_reads','user_achievements','community_members','event_participants','event_messages','community_messages','event_reviews','user_trust_score_overrides','user_reputation_log','user_trust_scores','user_trust_scores_backup_2026_08','user_penalties','user_restrictions','user_consents','user_data_requests','profile_private','user_roles'] LOOP
 EXECUTE format('DELETE FROM public.%I WHERE user_id=$1',t) USING p_user_id;
 END LOOP;
 DELETE FROM friendships WHERE user_id=p_user_id OR friend_id=p_user_id;
 IF EXISTS(SELECT 1 FROM marketplace_orders WHERE buyer_id=p_user_id OR organizer_id=p_user_id) OR EXISTS(SELECT 1 FROM marketplace_products WHERE organizer_id=p_user_id) THEN RAISE EXCEPTION 'MARKETPLACE_REVIEW_REQUIRED: Há registros comerciais; retenção fiscal não está ativada.'; END IF;
 DELETE FROM profiles WHERE user_id=p_user_id;
 FOR x IN SELECT c.table_name,c.column_name FROM information_schema.columns c JOIN pg_class pc ON pc.relname=c.table_name JOIN pg_namespace pn ON pn.oid=pc.relnamespace AND pn.nspname='public' WHERE c.table_schema='public' AND c.data_type='uuid' AND pc.relkind='r' AND c.table_name NOT IN('deletion_jobs') LOOP
 EXECUTE format('SELECT EXISTS(SELECT 1 FROM public.%I WHERE %I=$1)',x.table_name,x.column_name) INTO found_person USING p_user_id;
 IF found_person THEN RAISE EXCEPTION 'DELETION_RESIDUAL: Dados identificáveis ainda existem em %.%',x.table_name,x.column_name; END IF;
 END LOOP;
 UPDATE deletion_jobs SET stage=2 WHERE user_id=p_user_id;
END $$;
REVOKE ALL ON FUNCTION public.delete_user_data(uuid) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.delete_user_data(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.finish_user_deletion(p_user_id uuid,p_lease uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE j deletion_jobs; BEGIN SELECT * INTO j FROM deletion_jobs WHERE user_id=p_user_id AND lease_id=p_lease FOR UPDATE; IF NOT FOUND OR j.stage<>2 THEN RAISE EXCEPTION 'Etapas de exclusão incompletas'; END IF; IF EXISTS(SELECT 1 FROM auth.users WHERE id=p_user_id) THEN RAISE EXCEPTION 'A autenticação ainda não foi excluída'; END IF; UPDATE deletion_audit SET status='completed',completed_at=now() WHERE id=j.audit_id; DELETE FROM deletion_jobs WHERE user_id=p_user_id; END $$;
REVOKE ALL ON FUNCTION public.finish_user_deletion(uuid,uuid) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.finish_user_deletion(uuid,uuid) TO service_role;
DO $privileges$ BEGIN IF has_function_privilege('anon','public.delete_user_data(uuid)','EXECUTE') OR has_function_privilege('authenticated','public.delete_user_data(uuid)','EXECUTE') OR NOT has_function_privilege('service_role','public.delete_user_data(uuid)','EXECUTE') THEN RAISE EXCEPTION 'Privilégios de exclusão incorretos'; END IF; END $privileges$;