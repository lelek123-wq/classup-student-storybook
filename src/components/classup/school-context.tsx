import { createContext, useContext, Suspense, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useLocation, useRouter } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { getSchoolData } from '@/lib/classup.functions';
import { demoData } from '@/lib/classup-demo';
import type { SchoolData } from '@/lib/classup';

const SchoolContext = createContext<{ data: SchoolData; demo: boolean }>({ data: demoData, demo: true });
export function useSchool() { return useContext(SchoolContext); }
function SchoolLoader({ children, userId }: { children: ReactNode; userId: string }) {
  const load = useServerFn(getSchoolData);
  const { data } = useSuspenseQuery({ queryKey: ['school', userId], queryFn: () => load(), staleTime: 30_000 });
  return <SchoolContext.Provider value={{ data, demo: false }}>{children}</SchoolContext.Provider>;
}
export function SchoolProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const pathname = useLocation({ select: location => location.pathname });
  const client = useQueryClient();
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== 'SIGNED_IN' && event !== 'SIGNED_OUT' && event !== 'USER_UPDATED') return;
      setUserId(session?.user.id ?? null);
      if (event === 'SIGNED_OUT') client.clear();
      else client.invalidateQueries({ queryKey: ['school'] }).catch(console.error);
      router.invalidate().catch(console.error);
    });
    supabase.auth.getUser().then(({ data }) => { setUserId(data.user?.id ?? null); setReady(true); }).catch(() => { setReady(true); });
    return () => subscription.unsubscribe();
  }, [client, router]);
  if (!ready || pathname === '/auth' || pathname === '/reset-password') return <SchoolContext.Provider value={{ data: demoData, demo: true }}>{children}</SchoolContext.Provider>;
  if (!userId) return <SchoolContext.Provider value={{ data: demoData, demo: true }}>{children}</SchoolContext.Provider>;
  return <Suspense fallback={<div className="loading-screen">Carregando seus registros escolares…</div>}><SchoolLoader userId={userId}>{children}</SchoolLoader></Suspense>;
}
