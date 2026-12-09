import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { saveStudent, saveAcademicRecord, saveObservation, saveDecision } from '@/lib/classup.functions';
import type { Student, AcademicRecord, Observation } from '@/lib/classup';
import { subjects } from '@/lib/classup';
import { useSchool } from './school-context';
import { Modal } from './ui';
export function textField(data: FormData, name: string) { const value = data.get(name); return typeof value === 'string' ? value : ''; }
export function useAfterSave(onClose: () => void) {
  const client = useQueryClient();
  return async () => { await client.invalidateQueries({ queryKey: ['school'] }); toast.success('Registro salvo com sucesso.'); onClose(); };
}
export function StudentForm({ student, onClose }: { student?: Student; onClose: () => void }) {
  const save = useServerFn(saveStudent);
  const onSuccess = useAfterSave(onClose);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const mutation = useMutation({ mutationFn: save, onSuccess, onError: e => setError(e.message) });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    const form = new FormData(event.currentTarget);
    let photo_path = student?.photo_path ?? null;
    const file = form.get('photo');
    if (file instanceof File && file.size > 0) {
      if (file.size > 3 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) { setError('Envie uma foto JPG, PNG ou WebP de até 3 MB.'); return; }
      setUploading(true);
      const path = `${crypto.randomUUID()}.${file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp'}`;
      const { error: uploadError } = await supabase.storage.from('student-photos').upload(path,file);
      setUploading(false);
      if (uploadError) { setError('Não foi possível enviar a foto. Tente novamente.'); return; }
      photo_path = path;
    }
    mutation.mutate({ data: { ...(student ? { id: student.id } : {}), full_name: textField(form,'full_name'), enrollment: textField(form,'enrollment'), class_name: textField(form,'class_name'), course: textField(form,'course'), school_info: textField(form,'school_info'), needs_attention: form.get('needs_attention') === 'on', photo_path } });
  }
  return <Modal title={student ? 'Editar aluno' : 'Cadastrar aluno'} onClose={onClose}><form onSubmit={submit}><label className="form-field">Nome completo<input name="full_name" required minLength={3} defaultValue={student?.full_name}/></label><div className="form-grid"><label className="form-field">Matrícula<input name="enrollment" required defaultValue={student?.enrollment}/></label><label className="form-field">Turma<input name="class_name" required placeholder="Ex.: 1º A" defaultValue={student?.class_name}/></label></div><label className="form-field">Curso<input name="course" required placeholder="Ex.: Informática" defaultValue={student?.course}/></label><label className="form-field">Foto do aluno<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"/><small>JPG, PNG ou WebP · até 3 MB · acesso restrito à equipe.</small></label><label className="form-field">Informações escolares<textarea name="school_info" defaultValue={student?.school_info}/></label><label className="checkbox-field"><input type="checkbox" name="needs_attention" defaultChecked={student?.needs_attention}/>Sinalizar aluno que precisa de atenção</label>{error && <p className="form-error" role="alert">{error}</p>}<div className="form-actions"><button type="button" className="button secondary" onClick={onClose}>Cancelar</button><button className="button primary" disabled={uploading || mutation.isPending}>{uploading ? 'Enviando foto…' : mutation.isPending ? 'Salvando…' : 'Salvar aluno'}</button></div></form></Modal>;
}
export function AcademicForm({ student, term, year, record, onClose }: { student: Student; term: number; year: number; record?: AcademicRecord; onClose: () => void }) {
  const save = useServerFn(saveAcademicRecord);
  const mutation = useMutation({ mutationFn: save, onSuccess: useAfterSave(onClose) });
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); mutation.mutate({ data: { student_id: student.id, school_year: year, term, subject: textField(form,'subject'), grade: Number(textField(form,'grade')), absences: Number(textField(form,'absences')) } }); }
  return <Modal title={`${record ? 'Editar' : 'Adicionar'} disciplina · ${term}º bimestre`} onClose={onClose}><form onSubmit={submit}><p className="info-note">{student.full_name} · Ano letivo {year}</p><label className="form-field">Disciplina<select name="subject" defaultValue={record?.subject} disabled={Boolean(record)}>{subjects.map(subject => <option key={subject}>{subject}</option>)}</select>{record && <input type="hidden" name="subject" value={record.subject}/>}</label><div className="form-grid"><label className="form-field">Nota / média do bimestre<input name="grade" type="number" min="0" max="10" step="0.01" required defaultValue={record?.grade}/></label><label className="form-field">Quantidade de faltas<input name="absences" type="number" min="0" step="1" required defaultValue={record?.absences ?? 0}/></label></div>{mutation.error && <p className="form-error" role="alert">{mutation.error.message}</p>}<div className="form-actions"><button type="button" className="button secondary" onClick={onClose}>Cancelar</button><button className="button primary" disabled={mutation.isPending}>{mutation.isPending ? 'Salvando…' : 'Salvar informações'}</button></div></form></Modal>;
}
export function ObservationForm({ student, term, year, observation, onClose }: { student: Student; term: number; year: number; observation?: Observation; onClose: () => void }) {
  const save = useServerFn(saveObservation);
  const mutation = useMutation({ mutationFn: save, onSuccess: useAfterSave(onClose) });
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); mutation.mutate({ data: { ...(observation ? { id: observation.id } : {}), student_id: student.id, school_year: year, term, category: textField(form,'category'), content: textField(form,'content') } }); }
  return <Modal title={observation ? 'Editar observação' : 'Nova observação pedagógica'} onClose={onClose}><form onSubmit={submit}><p className="info-note">{student.full_name} · {term}º bimestre · {year}</p><label className="form-field">Categoria<select name="category" defaultValue={observation?.category}>{['Dificuldades de aprendizagem','Problemas de comportamento','Questões pessoais','Estratégias de acompanhamento','Observações gerais'].map(category => <option key={category}>{category}</option>)}</select></label><label className="form-field">Observação<textarea name="content" required defaultValue={observation?.content}/></label>{mutation.error && <p className="form-error" role="alert">{mutation.error.message}</p>}<div className="form-actions"><button type="button" className="button secondary" onClick={onClose}>Cancelar</button><button className="button primary" disabled={mutation.isPending}>{mutation.isPending ? 'Salvando…' : 'Salvar observação'}</button></div></form></Modal>;
}
export function DecisionForm({ student, year, onClose }: { student: Student; year: number; onClose: () => void }) {
  const { data } = useSchool();
  const save = useServerFn(saveDecision);
  const mutation = useMutation({ mutationFn: save, onSuccess: useAfterSave(onClose) });
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); const outcome = textField(form,'outcome'); if (outcome !== 'Aprovado' && outcome !== 'Aprovado pelo Conselho de Classe' && outcome !== 'Retido') return; mutation.mutate({ data: { student_id: student.id, school_year: year, term: 4, outcome, justification: textField(form,'justification') } }); }
  return <Modal title="Registrar decisão do conselho" onClose={onClose}><form onSubmit={submit}><p className="info-note">{student.full_name} · 4º bimestre · {year}<br/>Responsável: {data.profiles.find(p => p.id === data.userId)?.display_name || 'Coordenador'}</p><label className="form-field">Situação final<select name="outcome">{['Aprovado','Aprovado pelo Conselho de Classe','Retido'].map(value => <option key={value}>{value}</option>)}</select></label><label className="form-field">Justificativa<textarea name="justification" required placeholder="Descreva os fundamentos da decisão."/><small>A decisão mantém a identificação do responsável e não poderá ser sobrescrita.</small></label>{mutation.error && <p className="form-error" role="alert">{mutation.error.message}</p>}<div className="form-actions"><button type="button" className="button secondary" onClick={onClose}>Cancelar</button><button className="button primary" disabled={mutation.isPending}>{mutation.isPending ? 'Registrando…' : 'Confirmar decisão'}</button></div></form></Modal>;
}
