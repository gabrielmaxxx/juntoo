import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

export const PROFILE_COLUMNS = 'id, user_id, full_name, avatar_url, city, interests, created_at, updated_at, user_number, account_type, verified, verification_level, business_verified, onboarding_completed, bio, username' as const;
export const PRIVATE_PROFILE_COLUMNS = 'birth_date, suspended_reason, suspended_at, updated_at' as const;

export type OwnPrivateProfile = Pick<Tables<'profile_private'>, 'birth_date' | 'suspended_reason' | 'suspended_at'>;
export type ProfileUpdate = Partial<Tables<'profiles'>> & { birth_date?: string | null };

export async function readOwnPrivateProfile(userId: string): Promise<OwnPrivateProfile | null> {
  const { data, error } = await supabase.from('profile_private')
    .select(PRIVATE_PROFILE_COLUMNS).eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveOwnProfile(userId: string, updates: ProfileUpdate) {
  // Never send sensitive fields to profiles, even if an untyped caller supplies them.
  const { birth_date, ...remaining } = updates;
  const { suspended_reason: _reason, suspended_at: _at, ...publicUpdates } = remaining as typeof remaining & {
    suspended_reason?: unknown; suspended_at?: unknown;
  };
  if (Object.keys(publicUpdates).length > 0) {
    const { error } = await supabase.from('profiles').update(publicUpdates).eq('user_id', userId);
    if (error) throw error;
  }
  if (birth_date !== undefined) {
    const { error } = await supabase.from('profile_private').update({ birth_date }).eq('user_id', userId);
    if (error) throw error;
  }
}