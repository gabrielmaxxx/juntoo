UPDATE public.profile_private SET suspended_reason = NULL, suspended_at = NULL WHERE user_id = (SELECT user_id FROM public.profiles ORDER BY created_at LIMIT 1) AND suspended_reason = 'idade_nao_confirmada' AND birth_date IS NULL;

ALTER POLICY "Users and staff can view private profile data" ON public.profile_private
USING ((SELECT auth.uid()) = user_id OR (SELECT public.is_staff(auth.uid())));
ALTER POLICY "Users can create their own private profile data" ON public.profile_private
WITH CHECK ((SELECT auth.uid()) = user_id);
ALTER POLICY "Users and staff can update accessible private profile data" ON public.profile_private
USING ((SELECT auth.uid()) = user_id OR (SELECT public.is_staff(auth.uid())))
WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT public.is_staff(auth.uid())));

CREATE OR REPLACE FUNCTION public.set_profile_suspension(p_user_id uuid, p_reason text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_staff(auth.uid()) THEN
    RAISE EXCEPTION 'Permissão negada' USING ERRCODE = '42501';
  END IF;
  IF p_user_id IS NULL OR (p_reason IS NOT NULL AND (length(btrim(p_reason)) = 0 OR length(p_reason) > 1000)) THEN
    RAISE EXCEPTION 'Motivo ou usuário inválido' USING ERRCODE = '22023';
  END IF;
  UPDATE public.profile_private
  SET suspended_reason = p_reason,
      suspended_at = CASE WHEN p_reason IS NULL THEN NULL ELSE now() END
  WHERE user_id = p_user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Usuário não encontrado'; END IF;
  INSERT INTO public.moderation_logs(admin_id, action, target_type, target_id, reason)
  VALUES(auth.uid(), CASE WHEN p_reason IS NULL THEN 'clear_profile_suspension' ELSE 'set_profile_suspension' END, 'user', p_user_id::text, p_reason);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.set_profile_suspension(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_profile_suspension(uuid,text) TO authenticated, service_role;