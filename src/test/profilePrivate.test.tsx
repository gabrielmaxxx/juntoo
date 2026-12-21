import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuthContext } from '@/contexts/AuthContext';
import { readOwnPrivateProfile, saveOwnProfile } from '@/lib/profileData';

const mocks = vi.hoisted(() => ({ from: vi.fn(), tables: {} as Record<string, any>, getSession: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: mocks.from,
    rpc: vi.fn().mockResolvedValue({ data: [], error: null }),
    auth: {
      getSession: mocks.getSession,
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    },
  },
}));

function query(data: unknown, error: unknown = null) {
  const result = { data, error };
  const q = {
    select: vi.fn().mockReturnThis(), update: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue(result), maybeSingle: vi.fn().mockResolvedValue(result),
    then: (resolve: any, reject: any) => Promise.resolve(result).then(resolve, reject),
  };
  return q;
}

beforeEach(() => {
  mocks.tables = {
    profiles: query({ id: 'profile-id', user_id: 'owner', full_name: 'Pessoa', bio: '', city: null }),
    profile_private: query({ birth_date: '2010-01-01', suspended_reason: 'idade_nao_confirmada', suspended_at: '2026-01-01' }),
  };
  mocks.from.mockImplementation((name: string) => mocks.tables[name]);
  mocks.getSession.mockResolvedValue({ data: { session: { user: { id: 'owner' } } } });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('Separação de dados privados de perfil', () => {
  it('envia nascimento apenas à tabela privada e campos públicos apenas a profiles', async () => {
    await saveOwnProfile('owner', { full_name: 'Nome novo', birth_date: '2000-01-01' });
    expect(mocks.tables.profiles.update).toHaveBeenCalledWith({ full_name: 'Nome novo' });
    expect(mocks.tables.profiles.eq).toHaveBeenCalledWith('user_id', 'owner');
    expect(mocks.tables.profile_private.update).toHaveBeenCalledWith({ birth_date: '2000-01-01' });
    expect(mocks.tables.profile_private.eq).toHaveBeenCalledWith('user_id', 'owner');
  });

  it('não transmite campos de suspensão recebidos por um chamador sem tipos', async () => {
    await saveOwnProfile('owner', { birth_date: null, suspended_reason: null, suspended_at: null } as any);
    expect(mocks.tables.profiles.update).not.toHaveBeenCalled();
    expect(mocks.tables.profile_private.update).toHaveBeenCalledWith({ birth_date: null });
  });

  it('consulta os dados privados com filtro do próprio usuário', async () => {
    const data = await readOwnPrivateProfile('owner');
    expect(mocks.from).toHaveBeenCalledWith('profile_private');
    expect(mocks.tables.profile_private.eq).toHaveBeenCalledWith('user_id', 'owner');
    expect(data?.suspended_reason).toBe('idade_nao_confirmada');
  });

  it('propaga erro ao salvar nascimento e não informa sucesso', async () => {
    mocks.tables.profile_private = query(null, { message: 'Permissão negada' });
    await expect(saveOwnProfile('owner', { birth_date: '2000-01-01' })).rejects.toEqual({ message: 'Permissão negada' });
  });

  it('mantém a conta suspensa no contexto sem depender de user_restrictions', async () => {
    function Status() {
      const { isSuspended, profile } = useAuthContext();
      return <div>{profile ? (isSuspended ? 'Conta suspensa' : 'Conta ativa') : 'Carregando perfil'}</div>;
    }
    render(<QueryClientProvider client={new QueryClient()}><AuthProvider><Status /></AuthProvider></QueryClientProvider>);
    expect(await screen.findByText('Conta suspensa')).toBeInTheDocument();
    await waitFor(() => expect(mocks.tables.profiles.select).toHaveBeenCalled());
    const columns = mocks.tables.profiles.select.mock.calls[0][0];
    expect(columns).not.toBe('*');
    expect(columns).not.toMatch(/birth_date|suspended_reason|suspended_at/);
  });
});