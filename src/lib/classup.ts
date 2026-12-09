import type { Tables } from '@/integrations/supabase/types';

export type Student = Tables<'students'>;
export type AcademicRecord = Tables<'academic_records'>;
export type Observation = Tables<'observations'>;
export type Decision = Tables<'council_decisions'>;
export type StaffRole = 'coordenador' | 'pedagoga' | 'professor';
export type SchoolData = { students: Student[]; records: AcademicRecord[]; observations: Observation[]; decisions: Decision[]; profiles: Tables<'profiles'>[]; roles: Tables<'user_roles'>[]; userId: string; role: StaffRole | null };
export const roleLabels = { coordenador: 'Coordenador', pedagoga: 'Pedagoga', professor: 'Professor' };
export const subjects = ['Língua Portuguesa', 'Matemática', 'História', 'Geografia', 'Biologia', 'Física', 'Química', 'Inglês'];
export function canEditStudents(role: StaffRole | null) { return role === 'coordenador'; }
export function canEditObservations(role: StaffRole | null) { return role === 'pedagoga'; }
export function average(records: AcademicRecord[]) { return records.length ? records.reduce((sum, record) => sum + record.grade, 0) / records.length : null; }
export function initials(name: string) { return name.split(' ').filter(Boolean).slice(0, 2).map(part => part.charAt(0)).join(''); }
export function academicStatus(student: Student, decisions: Decision[], year: number) { return decisions.find(d => d.student_id === student.id && d.school_year === year)?.outcome ?? (student.needs_attention ? 'Precisa de atenção' : 'Em acompanhamento'); }
export function validDecision(outcome: string, justification: string, term: number) { return term === 4 && ['Aprovado', 'Aprovado pelo Conselho de Classe', 'Retido'].includes(outcome) && justification.trim().length > 0; }
export function schoolHead(title: string) { const description = 'ClassUp: gestão de alunos, acompanhamento pedagógico e Conselhos de Classe.'; return { meta: [{ title: `${title} | ClassUp` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} | ClassUp` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }; }
