import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Index from '@/pages/Index';

const { fetchEvent } = vi.hoisted(() => ({ fetchEvent: vi.fn() }));

vi.mock('@/contexts/AuthContext', () => ({
  useAuthContext: () => ({ user: null, profile: null, loading: false, restrictions: [], signOut: vi.fn() }),
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ single: fetchEvent }) }) }) },
}));
vi.mock('@/components/EventDetails', () => ({ EventDetails: ({ event }: any) => <div>{event.title}</div> }));
vi.mock('@/pages/AuthPage', () => ({ AuthPage: () => <div>Acesso à conta</div> }));
vi.mock('@/components/AppHeader', () => ({ AppHeader: () => null }));
vi.mock('@/components/Navigation', () => ({ Navigation: () => null }));
vi.mock('@/components/onboarding', () => ({ OnboardingFlow: () => null }));
vi.mock('@/components/JoinPrivateEvent', () => ({ JoinPrivateEvent: () => null }));
vi.mock('@/components/SplashScreen', () => ({ SplashScreen: () => null }));

afterEach(() => { cleanup(); vi.clearAllMocks(); });

function openEvent() {
  return render(
    <MemoryRouter initialEntries={['/eventos/public-event']}>
      <Routes><Route path="/eventos/:eventId" element={<Index />} /></Routes>
    </MemoryRouter>,
  );
}

describe('Acesso anônimo ao link de evento', () => {
  it('abre o evento público autorizado sem exigir login', async () => {
    fetchEvent.mockResolvedValue({ data: {
      id: 'public-event', title: 'Evento público autorizado', category: 'esportes',
      location: 'Praça', date: '2026-12-16', time: '16:00', created_by: 'creator',
    }, error: null });
    openEvent();
    expect(await screen.findByText('Evento público autorizado')).toBeInTheDocument();
    expect(screen.queryByText('Acesso à conta')).not.toBeInTheDocument();
  });

  it('não exibe detalhes quando a leitura é negada pelo banco', async () => {
    fetchEvent.mockResolvedValue({ data: null, error: { code: 'PGRST116' } });
    openEvent();
    expect(await screen.findByText('Acesso à conta')).toBeInTheDocument();
    expect(screen.queryByText('Evento público autorizado')).not.toBeInTheDocument();
  });
});