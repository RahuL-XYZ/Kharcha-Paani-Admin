import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ArrowRight, Eye, EyeOff, Moon, Sun, Wallet } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import SplitText from '../../components/ui/SplitText';
import ErrorState from '../../components/ErrorState';
import { useAuth } from './useAuth';
import { useTheme } from '../../context/useTheme';

const loginSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(6, 'Enter at least 6 characters.'),
});

const failures = {
  'auth/invalid-credential': 'The email or password is incorrect.',
  'auth/wrong-password': 'The email or password is incorrect.',
  'auth/user-not-found': 'The email or password is incorrect.',
  'auth/too-many-requests': 'Too many attempts. Try again later.',
  'auth/network-request-failed': 'Check your connection and try again.',
};

export default function LoginPage() {
  const { login, isFirebaseConfigured } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { state } = useLocation();
  const from = state?.from;
  const pathname = from?.pathname;
  const destination = typeof pathname === 'string' && pathname.startsWith('/') && !pathname.startsWith('//')
    ? { pathname, search: from.search, hash: from.hash } : '/dashboard';
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const ThemeIcon = isDark ? Sun : Moon;
  const PasswordIcon = showPassword ? EyeOff : Eye;

  async function submit({ email, password }) {
    setMessage('');
    if (!isFirebaseConfigured) {
      setMessage('Configure Firebase to sign in, or open the local preview.');
      return;
    }
    try {
      const result = await login(email, password);
      navigate(result.isAdmin ? destination : '/unauthorized', { replace: true });
    } catch (error) {
      setMessage(failures[error.code] || 'Unable to sign in. Try again.');
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex min-h-[var(--header-height)] items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Wallet size={18} aria-hidden="true" /></span>
          <span className="text-sm font-[650] tracking-tight sm:text-base">Kharcha Paani</span>
        </div>
        <Button variant="quiet" iconOnly onClick={toggleTheme} aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}><ThemeIcon size={18} aria-hidden="true" /></Button>
      </header>
      <main className="grid flex-1 place-items-center px-4 py-8">
        <section className="panel w-full max-w-[430px] p-5 sm:p-7">
          <SplitText text="Sign in to Kharcha Paani" className="page-title" />
          <p className="mt-2 text-sm text-muted-foreground">Use your administrator account to open the console.</p>
          {!isFirebaseConfigured && (
            <div className="mt-5 rounded-lg bg-info px-3.5 py-3 text-sm text-info-foreground">
              <p>Firebase is unconfigured in this preview.</p>
              <Link to="/dashboard" className="mt-1 inline-flex min-h-8 items-center gap-1 rounded-sm font-semibold underline underline-offset-3">Open local preview <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          )}
          {message && <ErrorState className="mt-5" title="Sign-in failed" message={message} />}
          <form className="mt-6 space-y-4" noValidate onSubmit={handleSubmit(submit)}>
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-sm font-semibold">Email</label>
              <Input id="admin-email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false}
                aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined}
                className="w-full" {...register('email')} />
              {errors.email && <p id="email-error" className="mt-1 text-sm text-error-foreground">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-sm font-semibold">Password</label>
              <div className="relative">
                <Input id="admin-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'password-error' : undefined}
                  className="w-full pr-12" {...register('password')} />
                <Button variant="quiet" iconOnly className="absolute inset-y-0 right-0" onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'} aria-controls="admin-password">
                  <PasswordIcon size={17} aria-hidden="true" />
                </Button>
              </div>
              {errors.password && <p id="password-error" className="mt-1 text-sm text-error-foreground">{errors.password.message}</p>}
            </div>
            <Button type="submit" variant="primary" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Signing in…' : 'Sign in'}<ArrowRight size={17} aria-hidden="true" />
            </Button>
          </form>
        </section>
      </main>
    </div>
  );
}
