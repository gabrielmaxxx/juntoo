import { getAuthUser, getServiceClient, jsonResponse } from '../_shared/auth.ts';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { clearPrefix, evidencePath, protectedHash, runDeletion } from './workflow.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return errorResponse('Método não permitido', 405);
  }

  const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  const userOrError = await getAuthUser(req);
  if (userOrError instanceof Response) return reply({ error: 'Entre na sua conta para solicitar a exclusão.' }, 401);
  let body: unknown;
  try { body = await req.json(); } catch { return reply({ error: 'Pedido inválido.' }, 400); }
  if (!z.object({}).strict().safeParse(body).success) return reply({ error: 'Pedido inválido.' }, 400);
  const secret = Deno.env.get('DELETION_HASH_SECRET');
  if (!secret || !Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')) return reply({ error: 'A exclusão está temporariamente indisponível. Nenhum dado foi apagado.' }, 503);
  const user = userOrError;
  const admin = getServiceClient();
  const lease = crypto.randomUUID();
  let auditId: string | undefined;
  const checked = async (operation: PromiseLike<{ error: unknown }>) => { const { error } = await operation; if (error) throw error; };
  try {
    const userHash = await protectedHash(user.id, secret);
    const emailHash = await protectedHash((user.email || user.id).trim().toLowerCase(), secret);
    const { data: job, error } = await admin.rpc('begin_user_deletion', { p_user_id: user.id, p_user_hash: userHash, p_email_hash: emailHash, p_lease: lease });
    if (error) throw error;
    if (job.completed) return reply({ completed: true, message: 'A exclusão já foi concluída.' });
    auditId = job.audit_id;
    await runDeletion(job.stage, {
      storage: async () => {
        for (const evidence of job.evidence) {
          const source = evidencePath(evidence.source_path, Deno.env.get('SUPABASE_URL')!);
          const { data, error: downloadError } = await admin.storage.from('report-evidence').download(source);
          if (downloadError || !data) throw new Error('EVIDENCE_DOWNLOAD_FAILED');
          await checked(admin.storage.from('retention-evidence').upload(evidence.object_path, data, { upsert: true, contentType: data.type || 'application/octet-stream' }));
          await checked(admin.from('retained_evidence').update({ source_path: null }).eq('id', evidence.id));
        }
        for (const bucket of ['avatars', 'verification-documents', 'report-evidence']) await clearPrefix(admin.storage.from(bucket), user.id);
        await checked(admin.from('deletion_jobs').update({ stage: 1 }).eq('user_id', user.id).eq('lease_id', lease));
      },
      sql: () => checked(admin.rpc('delete_user_data', { p_user_id: user.id })),
      auth: async () => {
        const existing = await admin.auth.admin.getUserById(user.id);
        if (existing.error && existing.error.status !== 404) throw existing.error;
        if (existing.data?.user) await checked(admin.auth.admin.deleteUser(user.id, false));
      },
      finish: () => checked(admin.rpc('finish_user_deletion', { p_user_id: user.id, p_lease: lease })),
      fail: async () => {
        await checked(admin.from('deletion_audit').update({ status: 'failed', completed_at: null }).eq('id', auditId!));
        await checked(admin.from('deletion_jobs').update({ lease_id: null, lease_until: null }).eq('user_id', user.id).eq('lease_id', lease));
      },
    });
    return reply({ completed: true, message: 'Conta excluída. Apenas os registros mínimos e as evidências temporárias previstos na política de retenção foram preservados.' });
  } catch (error) {
    const message = error && typeof error === 'object' && 'message' in error ? String(error.message) : '';
    if (!auditId && !message.includes('DELETION_BUSY')) {
      // Even a preflight refusal leaves a receipt, without an email or user ID.
      await admin.from('deletion_audit').upsert({ user_hash: await protectedHash(user.id, secret), status: 'failed' }, { onConflict: 'user_hash', ignoreDuplicates: true });
    }
    return reply({ completed: false, error: message.includes('LEGAL_HOLD') ? 'Há uma ordem legal protegendo registros. A moderação precisa revisar sua solicitação antes de continuar.' : message.includes('DELETION_BUSY') ? 'Uma tentativa ainda está em andamento. Aguarde antes de tentar novamente.' : 'A exclusão não foi concluída. Tente novamente: o processo continuará das etapas já realizadas, sem restaurar arquivos apagados.' }, message.includes('LEGAL_HOLD') || message.includes('DELETION_BUSY') ? 409 : 500);
  }
});
