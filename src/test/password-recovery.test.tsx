import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { usePasswordRecovery } from '@/hooks/use-password-recovery';

const auth = vi.hoisted(() => ({ getUser: vi.fn(), onAuthStateChange: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth } }));
let listener: (event: AuthChangeEvent, session: Session | null) => void;
const unsubscribe = vi.fn();
const user: User = { id: 'test-user', aud: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '' };
const session: Session = { user, access_token: 'test-only', refresh_token: 'test-only', expires_in: 3600, token_type: 'bearer' };

beforeEach(() => {
  vi.clearAllMocks();
  window.history.replaceState({}, '', '/reset-password');
  auth.onAuthStateChange.mockImplementation((callback: typeof listener) => {
    listener = callback;
    return { data: { subscription: { unsubscribe } } };
  });
});
afterEach(cleanup);

describe('Password recovery recognition', () => {
  it('recognizes the verified session after auth has consumed the URL hash', async () => {
    auth.getUser.mockResolvedValue({ data: { user }, error: null });
    const { result } = renderHook(usePasswordRecovery);
    await waitFor(() => expect(result.current).toBe('ready'));
  });
  it('recognizes PASSWORD_RECOVERY while initial verification is still pending', async () => {
    let finish: ((value: { data: { user: null }; error: null }) => void) | undefined;
    auth.getUser.mockReturnValue(new Promise(resolve => { finish = resolve; }));
    const { result } = renderHook(usePasswordRecovery);
    act(() => listener('PASSWORD_RECOVERY', session));
    expect(result.current).toBe('ready');
    await act(async () => { finish?.({ data: { user: null }, error: null }); });
    expect(result.current).toBe('ready');
  });
  it('does not authorize a recovery hash without a verified session', async () => {
    window.history.replaceState({}, '', '/reset-password#type=recovery');
    auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
    const { result } = renderHook(usePasswordRecovery);
    await waitFor(() => expect(result.current).toBe('invalid'));
  });
  it('rejects an expired link even with an existing session', async () => {
    window.history.replaceState({}, '', '/reset-password#error_code=otp_expired');
    auth.getUser.mockResolvedValue({ data: { user }, error: null });
    const { result } = renderHook(usePasswordRecovery);
    await waitFor(() => expect(result.current).toBe('invalid'));
  });
  it('removes access on sign-out and unsubscribes on unmount', async () => {
    auth.getUser.mockResolvedValue({ data: { user }, error: null });
    const { result, unmount } = renderHook(usePasswordRecovery);
    await waitFor(() => expect(result.current).toBe('ready'));
    act(() => listener('SIGNED_OUT', null));
    expect(result.current).toBe('invalid');
    unmount();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });
});