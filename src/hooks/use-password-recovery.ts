import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

// Auth consumes the recovery URL before React can read its hash.
// The hosted auth service still authorizes the password update itself.
export function usePasswordRecovery() {
  const [status, setStatus] = useState<'checking' | 'ready' | 'invalid'>('checking');
  useEffect(() => {
    let active = true;
    let recoveryReceived = false;
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const invalidLink = hash.has('error') || hash.has('error_code');
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' && session && !invalidLink) {
        recoveryReceived = true;
        setStatus('ready');
      } else if (event === 'SIGNED_OUT') {
        recoveryReceived = false;
        setStatus('invalid');
      }
    });
    supabase.auth.getUser().then(({ data, error }) => {
      if (active && !recoveryReceived) setStatus(!invalidLink && !error && data.user ? 'ready' : 'invalid');
    }).catch(() => {
      if (active && !recoveryReceived) setStatus('invalid');
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);
  return status;
}