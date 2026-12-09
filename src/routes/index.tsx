import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/classup/dashboard';
import { schoolHead } from '@/lib/classup';
export const Route = createFileRoute('/')({ head: () => schoolHead('Visão geral'), component: Dashboard });
