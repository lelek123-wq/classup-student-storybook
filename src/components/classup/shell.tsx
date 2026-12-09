import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { LayoutDashboard, Users, CalendarDays, MessageSquareText, ChartNoAxesCombined, GraduationCap, Settings2, Bell, ChevronDown, ArrowUpRight, Menu, X, LogOut, BookOpen, CircleHelp, Search } from 'lucide-react';
import { useSchool } from './school-context';
import { roleLabels, initials } from '@/lib/classup';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
const navigation = [
  { to: '/', label: 'Visão geral', icon: LayoutDashboard },
  { to: '/alunos', label: 'Alunos', icon: Users },
  { to: '/bimestres', label: 'Bimestres', icon: CalendarDays },
  { to: '/observacoes', label: 'Observações pedagógicas', icon: MessageSquareText },
  { to: '/historico', label: 'Histórico escolar', icon: ChartNoAxesCombined },
  { to: '/conselho', label: 'Conselho de Classe', icon: GraduationCap },
] as const;
export function Brand() { return <span className="brand"><span className="brand-mark"><BookOpen size={23} strokeWidth={2.4}/></span>Class<span className="brand-up">Up</span><span className="brand-dot">.</span></span>; }
export function Shell({ children }: { children: ReactNode }) {
  const { data, demo } = useSchool();
  const pathname = useLocation({ select: location => location.pathname });
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const profile = data.profiles.find(p => p.id === data.userId);
  const name = demo ? 'Visitante' : profile?.display_name || 'Profissional';
  if (pathname === '/auth' || pathname === '/reset-password') return children;
  async function logout() {
    try { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: '/auth', replace: true }); } catch { toast.error('Não foi possível sair. Tente novamente.'); }
  }
  return <div className="app-shell">
    {open && <button className="sidebar-scrim" aria-label="Fechar menu" onClick={() => setOpen(false)}/>}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <Link to="/" className="brand-link"><Brand/></Link><button className="mobile-close icon-button" aria-label="Fechar menu lateral" onClick={() => setOpen(false)}><X size={20}/></button>
      <div className="institution"><span className="institution-icon"><GraduationCap size={21}/></span><div><strong>Gestão escolar</strong><small>Conselhos de Classe</small></div><ChevronDown size={15}/></div>
      <span className="nav-label">PRINCIPAL</span><nav aria-label="Menu principal">{navigation.map(item => <Link key={item.to} to={item.to} className={`nav-item ${(item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)) ? 'active' : ''}`} onClick={() => setOpen(false)}><item.icon size={20}/><span>{item.label}</span>{item.to === '/conselho' && <span className="nav-new">FINAL</span>}</Link>)}</nav>
      <div className="sidebar-bottom"><Link className={`nav-item ${pathname === '/configuracoes' ? 'active' : ''}`} to="/configuracoes"><Settings2 size={20}/>Configurações</Link><button className="nav-item" onClick={() => toast.info('Precisa de ajuda? Consulte as orientações em Configurações.')}><CircleHelp size={20}/>Central de ajuda<ArrowUpRight size={16}/></button><div className="sidebar-note"><span className="note-icon">✦</span><strong>Cada aluno, uma trajetória.</strong><p>Acompanhe de perto.<br/>Transforme possibilidades.</p></div><div className="sidebar-footer"><span className="tiny-mark"><BookOpen size={15}/></span>ClassUp <span>v1.0</span></div></div>
    </aside>
    <div className="main-area"><header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-button" aria-label="Abrir menu" onClick={() => setOpen(true)}><Menu size={22}/></button><span>Ambiente acadêmico</span><span className="topbar-divider"/><span className="live-dot"/><small>{demo ? 'Demonstração' : 'Conectado'}</small></div><div className="topbar-right"><Link className="header-search" to="/alunos"><Search size={17}/><span>Buscar aluno…</span><kbd>⌕</kbd></Link><div className="notification-wrap"><button aria-label="Notificações" className="icon-button bell" onClick={() => setNotifications(!notifications)}><Bell size={20}/><i/></button>{notifications && <div className="notification-panel"><strong>Acompanhamento escolar</strong><p>{data.students.filter(s => s.needs_attention).length} alunos sinalizados para atenção.</p><Link to="/alunos" search={{ attention: true }} onClick={() => setNotifications(false)}>Ver alunos</Link></div>}</div><span className="topbar-divider"/>{demo ? <Link className="user-control" to="/auth"><span className="user-avatar">V</span><span><strong>Entrar no ClassUp</strong><small>Acesso da equipe</small></span><ChevronDown size={15}/></Link> : <button className="user-control" onClick={logout}><span className="user-avatar">{initials(name)}</span><span><strong>{name}</strong><small>{data.role ? roleLabels[data.role] : 'Aguardando liberação'}</small></span><LogOut size={16}/></button>}</div></header>
      <main className="page-content">{demo && <div className="demo-notice"><span>Você está explorando dados fictícios.</span><Link to="/auth">Entrar na minha instituição <ArrowUpRight size={13}/></Link></div>}{!demo && !data.role && <div className="pending-notice">Sua conta está confirmada. Aguarde a liberação de um coordenador para acessar os alunos.</div>}{children}</main><footer className="main-footer"><span>ClassUp · Um olhar completo para cada estudante.</span><span>Feito para apoiar a educação <span className="footer-heart">♡</span></span></footer>
    </div></div>;
}
