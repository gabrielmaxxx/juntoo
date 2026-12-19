CREATE TABLE public.profile_private (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  birth_date date,
  suspended_reason text,
  suspended_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON public.profile_private FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.profile_private TO authenticated;
GRANT INSERT (user_id, birth_date) ON public.profile_private TO authenticated;
GRANT UPDATE (birth_date) ON public.profile_private TO authenticated;
GRANT ALL ON public.profile_private TO service_role;

ALTER TABLE public.profile_private ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users and staff can view private profile data"
ON public.profile_private FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.is_staff(auth.uid()));

CREATE POLICY "Users can create their own private profile data"
ON public.profile_private FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users and staff can update accessible private profile data"
ON public.profile_private FOR UPDATE TO authenticated
USING (auth.uid() = user_id OR public.is_staff(auth.uid()))
WITH CHECK (auth.uid() = user_id OR public.is_staff(auth.uid()));

INSERT INTO public.profile_private (user_id, birth_date, suspended_reason, suspended_at)
SELECT user_id, birth_date, suspended_reason, suspended_at
FROM public.profiles;

DO $validate_copy$
BEGIN
  IF (SELECT COUNT(*) FROM public.profile_private) <> (SELECT COUNT(*) FROM public.profiles) THEN
    RAISE EXCEPTION 'Profile private copy count mismatch';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.profiles p
    LEFT JOIN public.profile_private pp ON pp.user_id = p.user_id
    WHERE pp.user_id IS NULL
       OR p.birth_date IS DISTINCT FROM pp.birth_date
       OR p.suspended_reason IS DISTINCT FROM pp.suspended_reason
       OR p.suspended_at IS DISTINCT FROM pp.suspended_at
  ) THEN
    RAISE EXCEPTION 'Profile private copied values mismatch';
  END IF;
END;
$validate_copy$;

DROP TRIGGER IF EXISTS trg_enforce_minimum_age ON public.profiles;

CREATE OR REPLACE FUNCTION public.is_user_blocked(_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profile_private
    WHERE user_id = _uid AND suspended_reason IS NOT NULL
  )
  OR EXISTS (
    SELECT 1 FROM public.user_restrictions
    WHERE user_id = _uid AND is_active
      AND restriction_type = 'restricted'
      AND (expires_at IS NULL OR expires_at > now())
  );
$$;

CREATE OR REPLACE FUNCTION public.enforce_minimum_age()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_age integer;
BEGIN
  IF NEW.birth_date IS NULL THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.birth_date IS NOT DISTINCT FROM NEW.birth_date THEN
    RETURN NEW;
  END IF;

  v_age := date_part('year', age(NEW.birth_date))::int;

  IF v_age < 18 THEN
    NEW.suspended_reason := 'idade_nao_confirmada';
    NEW.suspended_at := now();

    INSERT INTO public.moderation_logs (admin_id, action, target_type, target_id, reason, metadata)
    VALUES (
      '00000000-0000-0000-0000-000000000000'::uuid,
      'auto_suspend_underage',
      'user',
      NEW.user_id::text,
      'Data de nascimento informada indica idade inferior a 18 anos',
      jsonb_build_object('calculated_age', v_age, 'protocol', 'capitulo_12')
    );
  ELSIF NEW.suspended_reason = 'idade_nao_confirmada' THEN
    NEW.suspended_reason := NULL;
    NEW.suspended_at := NULL;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_minimum_age
BEFORE INSERT OR UPDATE OF birth_date ON public.profile_private
FOR EACH ROW EXECUTE FUNCTION public.enforce_minimum_age();

CREATE TRIGGER update_profile_private_updated_at
BEFORE UPDATE ON public.profile_private
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.guard_profile_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.is_privileged_write() THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.verified := false;
    NEW.verification_level := 0;
    NEW.business_verified := false;
  ELSE
    NEW.verified := OLD.verified;
    NEW.verification_level := OLD.verification_level;
    NEW.business_verified := OLD.business_verified;
    NEW.user_number := OLD.user_number;
    NEW.account_type := OLD.account_type;
    NEW.user_id := OLD.user_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_available_users(p_user_id uuid, p_city text DEFAULT NULL, p_interests text[] DEFAULT '{}'::text[])
RETURNS TABLE(id uuid, user_id uuid, interests text[], city text, location_lat double precision, location_lng double precision, expires_at timestamptz, created_at timestamptz, full_name text, avatar_url text, common_interests text[])
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT a.id, a.user_id, a.interests, a.city,
    round(a.location_lat::numeric, 2)::double precision,
    round(a.location_lng::numeric, 2)::double precision,
    a.expires_at, a.created_at, p.full_name, p.avatar_url,
    ARRAY(SELECT unnest(a.interests) INTERSECT SELECT unnest(p_interests))
  FROM public.availability a
  JOIN public.profiles p ON p.user_id = a.user_id
  WHERE auth.uid() IS NOT NULL
    AND a.is_active = true AND a.expires_at > now()
    AND a.user_id <> auth.uid()
    AND NOT EXISTS (
      SELECT 1 FROM public.profile_private pp
      WHERE pp.user_id = a.user_id AND pp.suspended_reason IS NOT NULL
    )
    AND (p_city IS NULL OR a.city = p_city)
    AND a.interests && p_interests
  ORDER BY a.created_at DESC
  LIMIT 50;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_birth_date date;
BEGIN
  BEGIN
    v_birth_date := NULLIF(NEW.raw_user_meta_data->>'birth_date', '')::date;
  EXCEPTION
    WHEN invalid_datetime_format OR invalid_text_representation OR datetime_field_overflow THEN
      v_birth_date := NULL;
  END;

  INSERT INTO public.profiles (user_id, full_name, avatar_url, city, interests)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url',
    NEW.raw_user_meta_data->>'city',
    CASE
      WHEN NEW.raw_user_meta_data->>'interests' IS NOT NULL
      THEN string_to_array(NEW.raw_user_meta_data->>'interests', ',')
      ELSE NULL
    END
  );

  INSERT INTO public.profile_private (user_id, birth_date)
  VALUES (NEW.id, v_birth_date)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.enforce_minimum_age(), public.handle_new_user() FROM PUBLIC, anon, authenticated;

ALTER TABLE public.profiles DROP COLUMN birth_date;
ALTER TABLE public.profiles DROP COLUMN suspended_reason;
ALTER TABLE public.profiles DROP COLUMN suspended_at;

DO $regression_tests$
DECLARE
  v_owner uuid;
  v_other uuid;
  v_original public.profile_private%ROWTYPE;
  v_test_started timestamptz := now();
  v_visible integer;
  v_log_metadata jsonb;
BEGIN
  SELECT p.user_id INTO v_owner
  FROM public.profiles p
  WHERE NOT EXISTS (
    SELECT 1 FROM public.user_restrictions ur
    WHERE ur.user_id = p.user_id AND ur.is_active AND ur.restriction_type = 'restricted'
  )
  ORDER BY p.created_at
  LIMIT 1;

  SELECT p.user_id INTO v_other
  FROM public.profiles p
  WHERE p.user_id <> v_owner
  ORDER BY p.created_at
  LIMIT 1;

  IF v_owner IS NULL OR v_other IS NULL THEN
    RAISE EXCEPTION 'Two existing profiles are required for privacy regression tests';
  END IF;

  SELECT * INTO v_original FROM public.profile_private WHERE user_id = v_owner;

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_owner, 'role', 'authenticated')::text, true);

  UPDATE public.profile_private
  SET birth_date = (CURRENT_DATE - interval '17 years')::date
  WHERE user_id = v_owner;

  SELECT COUNT(*) INTO v_visible
  FROM public.profile_private
  WHERE user_id = v_owner AND birth_date IS NOT NULL;
  IF v_visible <> 1 THEN
    RAISE EXCEPTION 'Owner cannot read own private data';
  END IF;

  SELECT COUNT(*) INTO v_visible
  FROM public.profile_private
  WHERE user_id = v_other;
  IF v_visible <> 0 THEN
    RAISE EXCEPTION 'Authenticated user can read another users private data';
  END IF;

  BEGIN
    UPDATE public.profile_private
    SET suspended_reason = 'teste_de_escalacao'
    WHERE user_id = v_owner;
    RAISE EXCEPTION 'Owner updated a protected suspension field';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  RESET ROLE;

  SELECT suspended_reason INTO STRICT v_original.suspended_reason
  FROM public.profile_private WHERE user_id = v_owner;
  IF v_original.suspended_reason <> 'idade_nao_confirmada' OR NOT public.is_user_blocked(v_owner) THEN
    RAISE EXCEPTION 'Underage suspension or account blocking failed';
  END IF;

  SELECT metadata INTO v_log_metadata
  FROM public.moderation_logs
  WHERE target_id = v_owner::text AND action = 'auto_suspend_underage' AND created_at >= v_test_started
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_log_metadata IS NULL
     OR v_log_metadata ? 'birth_date'
     OR (v_log_metadata->>'calculated_age') !~ '^-?[0-9]+$'
     OR v_log_metadata->>'protocol' <> 'capitulo_12' THEN
    RAISE EXCEPTION 'Underage moderation metadata contains invalid fields';
  END IF;

  UPDATE public.profile_private
  SET birth_date = (CURRENT_DATE - interval '18 years')::date
  WHERE user_id = v_owner;

  IF EXISTS (
    SELECT 1 FROM public.profile_private
    WHERE user_id = v_owner AND suspended_reason = 'idade_nao_confirmada'
  ) THEN
    RAISE EXCEPTION 'Automatic age suspension was not cleared for an adult';
  END IF;

  UPDATE public.profile_private
  SET birth_date = v_original.birth_date,
      suspended_reason = v_original.suspended_reason,
      suspended_at = v_original.suspended_at,
      updated_at = v_original.updated_at
  WHERE user_id = v_owner;

  DELETE FROM public.moderation_logs
  WHERE target_id = v_owner::text
    AND action = 'auto_suspend_underage'
    AND created_at >= v_test_started;

  IF NOT has_column_privilege('authenticated', 'public.profile_private', 'birth_date', 'UPDATE') THEN
    RAISE EXCEPTION 'Authenticated role cannot update birth_date';
  END IF;
  IF has_column_privilege('authenticated', 'public.profile_private', 'suspended_reason', 'UPDATE')
     OR has_column_privilege('authenticated', 'public.profile_private', 'suspended_at', 'UPDATE') THEN
    RAISE EXCEPTION 'Authenticated role has suspension column privileges';
  END IF;
END;
$regression_tests$;
