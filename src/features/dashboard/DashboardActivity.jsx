import { Link } from 'react-router-dom';
import * as Tabs from '@radix-ui/react-tabs';
import { m, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Building2, Receipt, UserRound } from 'lucide-react';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import { formatCurrency, formatDateShort } from '../../utils/formatters';
import { categoryVisual } from './categoryVisual';

function ViewAll({ to, label }) {
  return <Link to={to} aria-label={'View all ' + label} className="inline-flex min-h-8 items-center gap-1 rounded-md px-1 text-xs font-semibold text-accent-foreground underline-offset-3 hover:underline">View all <ArrowUpRight size={14} aria-hidden="true" /></Link>;
}

function ExpenseActivity({ sample, retry }) {
  const reduced = useReducedMotion();
  return (
    <section className="dash-surface min-w-0 p-4 sm:p-5" aria-labelledby="expense-feed">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="expense-feed" className="text-base font-semibold tracking-[-.025em]">{sample?.ordered === false ? 'Expense sample' : 'Recent transactions'}</h3>
        <ViewAll to="/expenses" label="expenses" />
      </div>
      {sample == null ? <ErrorState className="mt-3" title="Transactions unavailable" onRetry={retry} /> : sample.records.length === 0 ? (
        <EmptyState icon={Receipt} title="No transactions recorded" />
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {sample.records.slice(0, 5).map((record, index) => {
            const category = record.category || 'Other';
            const { Icon, tone } = categoryVisual(category);
            const name = record.title || 'Untitled expense';
            const to = record.householdId && '/expenses/' + encodeURIComponent(record.id) + '?householdId=' + encodeURIComponent(record.householdId);
            return (
              <m.li key={(record.householdId || '') + '/' + record.id}
                initial={reduced ? false : { opacity: .6, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .23, delay: reduced ? 0 : index * .032 }}
                className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 py-2.5 sm:gap-3">
                <span className="category-icon size-8 rounded-[10px]" style={{ '--tone': tone }}><Icon size={16} aria-hidden="true" /></span>
                <div className="min-w-0">
                  {to ? <Link to={to} className="inline-block rounded-sm text-sm font-semibold wrap-break-word underline-offset-4 hover:underline">{name}</Link> : <p className="text-sm font-semibold wrap-break-word">{name}</p>}
                  <p className="text-xs wrap-break-word text-muted-foreground">{category}</p>
                </div>
                <div className="max-w-[32vw] text-right sm:max-w-none">
                  <p className="text-sm font-semibold wrap-break-word tabular-nums">{formatCurrency(record.amount)}</p>
                  <p className="text-xs wrap-break-word text-muted-foreground">{formatDateShort(record.date || record.createdAt)}</p>
                </div>
              </m.li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function RegistrationFeed({ households, rows, retry }) {
  const Icon = households ? Building2 : UserRound;
  const path = households ? '/groups' : '/users';
  const noun = households ? 'households' : 'users';
  return (
    <>
      <div className="flex justify-end"><ViewAll to={path} label={noun} /></div>
      {rows == null ? <ErrorState title="Records unavailable" onRetry={retry} /> : rows.length === 0 ? (
        <EmptyState icon={Icon} title={households ? 'No households found' : 'No recent registrations'} />
      ) : (
        <ul className="divide-y divide-border">
          {rows.map((record) => {
            const members = record.memberIds?.length ?? record.memberCount;
            const meta = households ? [record.category, record.inviteCode && 'Code ' + record.inviteCode, members != null && members + (members === 1 ? ' member' : ' members')].filter(Boolean).join(' · ') : record.email || record.id;
            return (
              <li key={record.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2.5 py-2.5">
                <span className="category-icon row-span-2 size-8 rounded-[10px]" style={{ '--tone': households ? 'var(--chart-2)' : 'var(--chart-3)' }}><Icon size={16} aria-hidden="true" /></span>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <Link to={path + '/' + encodeURIComponent(record.id)} className="rounded-sm text-sm font-semibold wrap-break-word underline-offset-4 hover:underline">{record.name || (households ? 'Unnamed household' : 'Anonymous user')}</Link>
                  <p className="text-[11px] whitespace-nowrap text-muted-foreground">{formatDateShort(record.createdAt)}</p>
                </div>
                <p className="text-xs wrap-break-word text-muted-foreground">{meta}</p>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default function DashboardActivity({ sample, groups, users, retry }) {
  const tabClass = 'min-h-8 rounded-md px-2.5 text-xs font-semibold whitespace-nowrap text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs';
  return (
    <div className="activity-grid items-start">
      <ExpenseActivity sample={sample} retry={retry} />
      <section className="dash-surface p-4 sm:p-5" aria-labelledby="workspace-feed">
        <Tabs.Root defaultValue="households">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 id="workspace-feed" className="text-base font-semibold tracking-[-.025em]">New registrations</h3>
            <Tabs.List aria-label="Registration activity" className="flex rounded-lg bg-muted p-0.5">
              <Tabs.Trigger value="households" className={tabClass}>Households</Tabs.Trigger>
              <Tabs.Trigger value="users" className={tabClass}>Users</Tabs.Trigger>
            </Tabs.List>
          </div>
          <Tabs.Content className="mt-1 rounded-md" value="households"><RegistrationFeed households rows={groups} retry={retry} /></Tabs.Content>
          <Tabs.Content className="mt-1 rounded-md" value="users"><RegistrationFeed rows={users} retry={retry} /></Tabs.Content>
        </Tabs.Root>
      </section>
    </div>
  );
}
