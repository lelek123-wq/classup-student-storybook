import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { schoolHead, academicStatus } from '@/lib/classup';
import { useSchool } from '@/components/classup/school-context';
import { PageHeading, EmptyState, StudentLink, StatusBadge } from '@/components/classup/ui';
import { HistoryTable, EvolutionChart } from '@/components/classup/history';
export const Route = createFileRoute('/historico')({ validateSearch: z.object({ student: z.string().optional(), year: z.number().optional() }), head: () => schoolHead('Histórico escolar'), component: HistoryPage });
function HistoryPage() {
  const { data } = useSchool(); const search = Route.useSearch(); const navigate = Route.useNavigate(); const year = search.year ?? 2026;
  const student = data.students.find(s => s.id === search.student) ?? data.students[0];
  return <><PageHeading eyebrow="UMA TRAJETÓRIA, MUITAS POSSIBILIDADES" title="Histórico escolar" description="Veja a evolução completa, compare os bimestres e acompanhe conquistas."/><div className="toolbar" style={{ border: 0, padding: '0 0 22px' }}><select aria-label="Aluno do histórico" className="select-control student-choice" value={student?.id ?? ''} onChange={async event => { await navigate({ search: prev => ({ ...prev, student: event.target.value }) }); }}>{!student && <option value="">Selecione um aluno</option>}{data.students.map(s => <option value={s.id} key={s.id}>{s.full_name}</option>)}</select><label>Ano letivo <input aria-label="Ano letivo do histórico" className="select-control" type="number" min="2000" max="2100" value={year} onChange={async event => { await navigate({ search: prev => ({ ...prev, year: Number(event.target.value) }) }); }}/></label></div>{student ? <><div className="panel student-profile"><StudentLink student={student}/><StatusBadge attention={student.needs_attention} label={academicStatus(student,data.decisions,year)}/></div><HistoryTable data={data} student={student} year={year}/><div style={{ marginTop: 22 }}><EvolutionChart data={data} student={student} year={year}/></div></> : <EmptyState title="Nenhum aluno cadastrado" description="Cadastre estudantes para começar a acompanhar o histórico escolar."/>}</>;
}
