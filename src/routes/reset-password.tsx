import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { schoolHead } from '@/lib/classup';
import { Brand } from '@/components/classup/shell';
import { textField } from '@/components/classup/forms';
export const Route = createFileRoute('/reset-password')({ head: () => schoolHead('Nova senha'), component: ResetPage });
function ResetPage() {
  const [valid, setValid] = useState(false); const [busy,setBusy] = useState(false); const [message,setMessage] = useState(''); const [error,setError] = useState('');
  useEffect(() => { const hash = new URLSearchParams(window.location.hash.slice(1)); if (hash.get('type') === 'recovery') setValid(true); return undefined; }, []);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); const form = new FormData(event.currentTarget); const password = textField(form,'password'); if (password !== textField(form,'confirm')) { setError('As senhas precisam ser iguais.'); setBusy(false); return; } try { const { error } = await supabase.auth.updateUser({ password }); if (error) throw new Error('O link expirou ou não é válido. Solicite um novo link.'); setMessage('Sua senha foi atualizada.'); } catch (error) { setError(error instanceof Error ? error.message : 'Não foi possível atualizar a senha.'); } finally { setBusy(false); } }
  return <div className="auth-form-side" style={{ minHeight: '100vh' }}><form className="auth-form" onSubmit={submit}><Brand/><h2>Defina sua nova senha</h2><p>Utilize uma senha de pelo menos 8 caracteres.</p>{valid ? <><label className="form-field">Nova senha<input type="password" name="password" autoComplete="new-password" minLength={8} required/></label><label className="form-field">Confirmar nova senha<input type="password" name="confirm" autoComplete="new-password" minLength={8} required/></label>{error && <p className="form-error" role="alert">{error}</p>}{message ? <p className="info-note" role="status">{message}</p> : <button className="button primary" disabled={busy}>{busy ? 'Salvando…' : 'Salvar nova senha'}</button>}</> : <p className="info-note">Abra o link recebido por e-mail para redefinir a senha. Se ele expirou, solicite outro na tela de acesso.</p>}<Link to="/auth" className="auth-demo">Voltar ao acesso</Link></form></div>;
}
