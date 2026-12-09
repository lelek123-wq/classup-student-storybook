import { describe, expect, it } from 'vitest';
import { canEditStudents, canEditObservations, average, validDecision, academicStatus } from '@/lib/classup';
import { demoData } from '@/lib/classup-demo';
describe('ClassUp permissions', () => {
  it('only the coordinator edits academic information and students', () => { expect(canEditStudents('coordenador')).toBe(true); expect(canEditStudents('pedagoga')).toBe(false); expect(canEditStudents('professor')).toBe(false); expect(canEditStudents(null)).toBe(false); });
  it('only the pedagogue writes observations', () => { expect(canEditObservations('pedagoga')).toBe(true); expect(canEditObservations('coordenador')).toBe(false); expect(canEditObservations('professor')).toBe(false); });
  it('requires the fourth term and a justification for every council outcome', () => { for (const outcome of ['Aprovado','Aprovado pelo Conselho de Classe','Retido']) { expect(validDecision(outcome,'Análise do histórico completo.',4)).toBe(true); expect(validDecision(outcome,' ',4)).toBe(false); expect(validDecision(outcome,'Justificativa',3)).toBe(false); } expect(validDecision('Outro','Justificativa',4)).toBe(false); });
  it('does not report an unrecorded average as zero', () => { expect(average([])).toBeNull(); const record = demoData.records[0]; if (!record) throw new Error('Missing fixture'); expect(average([{ ...record, grade: 6 },{ ...record, grade: 8 }])).toBe(7); });
  it('does not infer approval without an explicit council decision', () => { const student = demoData.students[2]; if (!student) throw new Error('Missing fixture'); expect(academicStatus(student,[],2026)).toBe('Em acompanhamento'); });
});
