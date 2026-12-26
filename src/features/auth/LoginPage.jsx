import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LazyMotion, domAnimation, m, useReducedMotion } from 'motion/react';
import * as z from 'zod';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useAuth } from './useAuth';
import { useTheme } from '../../context/useTheme';
import LoginShowcase, { BrandMark } from './LoginShowcase';
import './login.css';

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
  const reduced = useReducedMotion();
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { state } = useLocation();
  const from = state?.from;
  const pathname = from?.pathname;
  const destination = typeof pathname === 'string' && pathname.startsWith('/') && !pathname.startsWith('//')
    ? { pathname, search: from.search, hash: from.hash } : '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const ThemeIcon = isDark ? Sun : Moon;
  const PasswordIcon = showPassword ? EyeOff : Eye;

  async function submit({ email, password }) {
    if (isSubmitting) return;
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

  const reveal = (delay = 0) => ({
    initial: reduced ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.4, delay: reduced ? 0 : delay, ease: [0.22, 0.7, 0.2, 1] },
  });

  return (
    <LazyMotion features={domAnimation}>
      <div className="login-shell grid min-h-dvh lg:grid-cols-2">
        {/* Left split: rich fintech showcase */}
        <LoginShowcase />

        {/* Right split: clean authentication form */}
        <div className="login-form-panel relative flex min-h-dvh flex-col px-5 py-6 sm:px-10 sm:py-8 lg:px-14 xl:px-20">
          {/* Top bar: mobile brand mark + theme toggle */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 lg:invisible lg:pointer-events-none">
              <BrandMark size={34} />
              <div>
                <p className="login-heading text-sm leading-tight font-semibold">Kharcha Paani</p>
                <p className="text-[11px] leading-tight text-[var(--login-text-muted)]">Admin Console</p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="login-theme-btn grid size-10 shrink-0 place-items-center rounded-xl"
            >
              <ThemeIcon size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>

          {/* Centered form container */}
          <main className="mx-auto my-auto flex w-full max-w-[400px] flex-col py-10">
            <m.div {...reveal(0.05)}>
              <h1 className="login-heading text-[30px] leading-[1.15] font-semibold sm:text-[34px]">
                Welcome back.
              </h1>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--login-text-secondary)]">
                Sign in to your admin workspace.
              </p>
            </m.div>

            {!isFirebaseConfigured && (
              <m.div
                {...reveal(0.1)}
                className="mt-6 rounded-xl border border-info-foreground/15 bg-info px-4 py-3 text-sm text-info-foreground"
              >
                <p>Firebase is unconfigured in this preview.</p>
                <Link
                  to="/dashboard"
                  className="mt-1.5 inline-flex items-center gap-1 font-semibold underline underline-offset-4 hover:opacity-85"
                >
                  Open local preview
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </m.div>
            )}

            {message && (
              <m.div
                initial={reduced ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                aria-live="assertive"
                className="mt-6 flex items-start gap-2.5 rounded-xl border border-error-foreground/20 bg-error px-3.5 py-3 text-sm text-error-foreground"
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
                <p className="leading-snug">{message}</p>
              </m.div>
            )}

            <m.form
              {...reveal(0.14)}
              className="mt-8 space-y-5"
              noValidate
              onSubmit={handleSubmit(submit)}
            >
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-2 block text-[13px] font-medium text-[var(--login-text)]"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--login-text-muted)]"
                  />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="admin@kharchapaani.app"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    className="login-input h-12 w-full rounded-xl pr-4 pl-10 text-sm disabled:opacity-60"
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p id="email-error" className="mt-1.5 text-[13px] text-error-foreground">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-2 block text-[13px] font-medium text-[var(--login-text)]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--login-text-muted)]"
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    className="login-input h-12 w-full rounded-xl pr-12 pl-10 text-sm disabled:opacity-60"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    disabled={isSubmitting}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-controls="admin-password"
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-[var(--login-text-muted)] transition-colors hover:text-[var(--login-text)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--login-input-focus)] disabled:opacity-50"
                  >
                    <PasswordIcon size={17} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </div>
                {errors.password && (
                  <p id="password-error" className="mt-1.5 text-[13px] text-error-foreground">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="login-submit-btn mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={17} className="motion-safe:animate-spin" aria-hidden="true" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                  </>
                )}
              </button>
            </m.form>

            {/* Authorized administrators only notice */}
            <m.div
              {...reveal(0.22)}
              className="login-notice mt-7 flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-[12.5px] leading-relaxed"
            >
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[var(--login-accent)]" aria-hidden="true" />
              <p>
                <span className="font-semibold text-[var(--login-text)]">Authorized administrators only.</span>{' '}
                Access requires a verified administrator claim.
              </p>
            </m.div>
          </main>

          {/* Subtle bottom line */}
          <p className="text-center text-xs text-[var(--login-text-muted)] lg:text-left">
            Kharcha Paani · Administrative Console
          </p>
        </div>
      </div>
    </LazyMotion>
  );
}
