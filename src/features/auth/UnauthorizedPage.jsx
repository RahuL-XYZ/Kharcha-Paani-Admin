import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, ShieldAlert } from 'lucide-react';
import Button from '../../components/ui/Button';
import ErrorState from '../../components/ErrorState';
import { useAuth } from './useAuth';

export default function UnauthorizedPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function signOut() {
    setBusy(true);
    setError(false);
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <section className="panel w-full max-w-md p-5 sm:p-7">
        <span className="grid size-10 place-items-center rounded-lg bg-warning text-warning-foreground"><ShieldAlert size={21} aria-hidden="true" /></span>
        <h1 className="page-title mt-4">Administrator access required</h1>
        <p className="mt-2 wrap-break-word text-sm leading-6 text-secondary-foreground">
          {user?.email ? <>Your account <strong>{user.email}</strong> requires administrator access.</> : 'This page requires an administrator account.'}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">Contact your administrator to request access.</p>
        {error && <ErrorState className="mt-4" title="Sign-out failed" message="Try signing out again." />}
        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/login" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-input px-3 text-sm font-semibold hover:bg-muted"><ArrowLeft size={16} aria-hidden="true" />Back to sign in</Link>
          <Button variant="quiet" onClick={signOut} disabled={busy}><LogOut size={16} aria-hidden="true" />{busy ? 'Signing out…' : 'Sign out'}</Button>
        </div>
      </section>
    </main>
  );
}
