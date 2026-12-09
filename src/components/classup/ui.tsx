import { Link } from '@tanstack/react-router';
import { X, ArrowUpRight, ChevronRight } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import type { Student } from '@/lib/classup';
import { initials } from '@/lib/classup';
export function PageHeading({ title, description, eyebrow, action }: { title: string; description: string; eyebrow?: string; action?: ReactNode }) { return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1><p>{description}</p></div>{action}</div>; }
export function StudentAvatar({ student, size = 'normal', photo }: { student: Student; size?: 'normal' | 'large'; photo?: string }) { return <span className={`student-avatar ${size === 'large' ? 'avatar-large' : ''} tone-${student.full_name.length % 4}`}>{photo ? <img src={photo} alt={student.full_name}/> : initials(student.full_name)}</span>; }
export function StatusBadge({ attention, label }: { attention: boolean; label?: string }) { return <span className={`status-badge ${attention ? 'attention' : 'good'}`}><i/>{label ?? (attention ? 'Precisa de atenção' : 'Em acompanhamento')}</span>; }
export function SectionTitle({ title, subtitle, to }: { title: string; subtitle?: string; to?: '/alunos' | '/observacoes' | '/bimestres' }) { return <div className="section-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{to && <Link to={to}>Ver todos <ArrowUpRight size={15}/></Link>}</div>; }
export function EmptyState({ title, description }: { title: string; description: string }) { return <div className="empty-state"><h3>{title}</h3><p>{description}</p></div>; }
export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className="modal" onCancel={onClose}><div className="modal-heading"><h2>{title}</h2><button className="icon-button" aria-label="Fechar janela" onClick={onClose}><X size={21}/></button></div>{children}</dialog>;
}
export function StudentLink({ student }: { student: Student }) { return <Link className="student-link" to="/alunos/$id" params={{ id: student.id }}><StudentAvatar student={student}/><span><strong>{student.full_name}</strong><small>Matrícula {student.enrollment}</small></span></Link>; }
export function TermTabs({ term, onChange }: { term: number; onChange: (term: number) => void }) { return <div className="term-tabs" role="tablist" aria-label="Bimestres">{[1,2,3,4].map(t => <button key={t} role="tab" aria-selected={term === t} className={term === t ? 'selected' : ''} onClick={() => onChange(t)}>{t}º bimestre{t === 4 && <span>Final</span>}</button>)}</div>; }
export function Breadcrumb({ current }: { current: string }) { return <div className="breadcrumb"><Link to="/alunos">Alunos</Link><ChevronRight size={14}/><span>{current}</span></div>; }
