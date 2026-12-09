import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { SchoolData } from './classup';

export const getSchoolData = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<SchoolData> => {
  const { error: claimError } = await context.supabase.rpc('claim_initial_coordinator');
  if (claimError) throw new Error('Não foi possível verificar seu acesso.');
  const [students, records, observations, decisions, profiles, roles] = await Promise.all([
    context.supabase.from('students').select('*').order('full_name'),
    context.supabase.from('academic_records').select('*'),
    context.supabase.from('observations').select('*').order('created_at', { ascending: false }),
    context.supabase.from('council_decisions').select('*'),
    context.supabase.from('profiles').select('*'),
    context.supabase.from('user_roles').select('*'),
  ]);
  if ([students.error,records.error,observations.error,decisions.error,profiles.error,roles.error].some(Boolean)) throw new Error('Não foi possível carregar os registros escolares.');
  const role = roles.data?.find(r => r.user_id === context.userId)?.role ?? null;
  return { students: students.data ?? [], records: records.data ?? [], observations: observations.data ?? [], decisions: decisions.data ?? [], profiles: profiles.data ?? [], roles: roles.data ?? [], userId: context.userId, role };
});
const studentSchema = z.object({ id: z.string().uuid().optional(), full_name: z.string().trim().min(3), enrollment: z.string().trim().min(1), class_name: z.string().trim().min(1), course: z.string().trim().min(1), school_info: z.string(), needs_attention: z.boolean(), photo_path: z.string().nullable() });
export const saveStudent = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(studentSchema).handler(async ({ context, data }) => {
  const { id, ...values } = data;
  const result = id ? await context.supabase.from('students').update(values).eq('id', id).select('id').single() : await context.supabase.from('students').insert(values).select('id').single();
  if (result.error) throw new Error('Não foi possível salvar. Verifique sua permissão e se a matrícula já existe.');
  return result.data;
});
export const saveAcademicRecord = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ student_id: z.string().uuid(), school_year: z.number().int(), term: z.number().int().min(1).max(4), subject: z.string().trim().min(1), grade: z.number().min(0).max(10), absences: z.number().int().min(0) })).handler(async ({ context, data }) => {
  const { error } = await context.supabase.from('academic_records').upsert({ ...data, updated_by: context.userId }, { onConflict: 'student_id,school_year,term,subject' });
  if (error) throw new Error('Não foi possível salvar as informações acadêmicas.');
  return { success: true };
});
export const saveObservation = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid().optional(), student_id: z.string().uuid(), school_year: z.number().int(), term: z.number().int().min(1).max(4), category: z.string().min(1), content: z.string().trim().min(1) })).handler(async ({ context, data }) => {
  const { id, ...values } = data;
  const result = id ? await context.supabase.from('observations').update({ ...values, author_id: context.userId }).eq('id',id).select('id').single() : await context.supabase.from('observations').insert({ ...values, author_id: context.userId }).select('id').single();
  if (result.error) throw new Error('Não foi possível salvar a observação.');
  return { success: true };
});
export const saveDecision = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ student_id: z.string().uuid(), school_year: z.number().int(), term: z.literal(4), outcome: z.enum(['Aprovado','Aprovado pelo Conselho de Classe','Retido']), justification: z.string().trim().min(1) })).handler(async ({ context, data }) => {
  const { term, ...values } = data;
  const { error } = await context.supabase.from('council_decisions').insert({ ...values, responsible_id: context.userId });
  if (error) throw new Error('Não foi possível registrar a decisão. Verifique se já existe uma decisão para este ano.');
  return { success: true };
});
export const assignRole = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ user_id: z.string().uuid(), role: z.enum(['coordenador','pedagoga','professor']) })).handler(async ({ context, data }) => {
  const { error } = await context.supabase.rpc('assign_staff_role', { target_user: data.user_id, new_role: data.role });
  if (error) throw new Error('Não foi possível alterar o acesso. Somente coordenadores podem liberar outros usuários.');
  return { success: true };
});
