import { Check, Moon, Sun } from 'lucide-react';
import { version } from '../../../package.json';
import DetailField from '../../components/DetailField';
import PageHeading from '../../components/PageHeading';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../auth/useAuth';
import { useTheme } from '../../context/useTheme';

const themes = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

export default function SettingsPage() {
  const { user, isAdmin, isFirebaseConfigured } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <div className="max-w-4xl space-y-5">
      <PageHeading title="Settings" description="Manage appearance and review your administrator session." />
      <section className="panel p-4 sm:p-5">
        <fieldset>
          <legend className="section-title">Appearance</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {themes.map(({ value, label, icon: Icon }) => (
              <label key={value} className="relative block cursor-pointer">
                <input type="radio" name="theme" value={value} checked={theme === value} onChange={() => setTheme(value)} className="peer sr-only" />
                <span className="flex min-h-14 items-center gap-3 rounded-lg border border-input px-3.5 text-sm font-semibold text-secondary-foreground peer-checked:border-accent-foreground peer-checked:bg-accent peer-checked:text-accent-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring hover:bg-muted">
                  <Icon size={18} aria-hidden="true" />{label}
                  {theme === value && <Check size={17} aria-hidden="true" className="ml-auto" />}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>
      <section className="panel p-4 sm:p-5" aria-labelledby="administrator-account">
        <h2 id="administrator-account" className="section-title">Administrator account</h2>
        <dl className="mt-4 grid gap-5 sm:grid-cols-2">
          <DetailField label="Email">{user?.email || '—'}</DetailField>
          <DetailField label="Account UID"><code>{user?.uid || '—'}</code></DetailField>
          <DetailField label="Administrator claim">
            {isAdmin ? <Badge tone="positive">Verified</Badge> : <Badge>{user ? 'Unavailable' : 'Signed out'}</Badge>}
          </DetailField>
          <DetailField label="Auth provider">Firebase Authentication</DetailField>
        </dl>
      </section>
      <details className="panel px-4 py-2 sm:px-5">
        <summary className="min-h-11 rounded-sm py-3 text-sm font-semibold">Application information</summary>
        <dl className="grid gap-5 border-t border-border py-4 sm:grid-cols-2">
          <DetailField label="Application">Kharcha Paani Admin Portal</DetailField>
          <DetailField label="Companion client">Kharcha Paani mobile app</DetailField>
          <DetailField label="Build version">{version}</DetailField>
          <DetailField label="Firebase configuration">{isFirebaseConfigured ? 'Configured' : 'Unconfigured preview'}</DetailField>
          <DetailField label="Records access">Read-only in this console</DetailField>
        </dl>
      </details>
    </div>
  );
}
