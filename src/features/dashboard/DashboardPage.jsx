import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { ChartNoAxesCombined, CircleDollarSign, Clock3, House, Receipt, RefreshCw, UsersRound } from 'lucide-react';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import StatCard from '../../components/StatCard';
import Button from '../../components/ui/Button';
import NumberTicker from '../../components/ui/NumberTicker';
import Skeleton from '../../components/ui/Skeleton';
import { useAuth } from '../auth/useAuth';
import { fetchDashboardSummary } from './dashboardService';
import { summarizeExpenses } from './expenseAnalytics';
import { formatCurrency, formatDate } from '../../utils/formatters';
import DashboardActivity from './DashboardActivity';
import DateRangeControl from './DateRangeControl';
import LedgerArtwork from './LedgerArtwork';
import './dashboard.css';

const ExpenseChartGrid = lazy(() => import('./ExpenseCharts'));

const emptyDates = { start: '', end: '' };
const entrance = {
  hidden: { opacity: .25, y: 9 },
  shown: { opacity: 1, y: 0, transition: { duration: .35, ease: [.22, .7, .2, 1] } },
};

function ExpenseVolume({ sample, metrics, timeFiltered, loading }) {
  return (
    <m.article className="hero-expenses" variants={entrance} aria-labelledby="volume-heading">
      <LedgerArtwork />
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-[10px] border border-[#89edbd]/24 bg-[#89edbd]/10 text-[#a1ffce]">
          <CircleDollarSign size={19} strokeWidth={1.7} aria-hidden="true" />
        </span>
        <div>
          <h2 id="volume-heading" className="text-[13px] font-semibold">Sampled expense volume</h2>
          <p className="hero-scope text-[11px]">{sample?.ordered === false ? 'Limited Firestore sample' : 'Expense sample'}</p>
        </div>
      </div>
      <div className="mt-2 w-full">
        {loading ? <Skeleton className="my-1 h-9 w-44 max-w-full bg-white/10" /> : (
          <p className="hero-value leading-[1.12] font-semibold wrap-break-word tracking-[-.065em] tabular-nums">
            {metrics ? (timeFiltered && metrics.count === 0 ? '—' : <NumberTicker value={metrics.volume} format={formatCurrency} />) : <span className="text-[23px] tracking-[-.04em]">Unavailable</span>}
          </p>
        )}
        <p className="hero-scope mt-1.5 text-xs font-medium">
          {metrics ? metrics.count + ' of ' + sample.records.length + ' sampled expenses' : 'Available when expense records load'}
        </p>
      </div>
    </m.article>
  );
}

function ChartPlaceholder({ loading, preview, title }) {
  return (
    <div className="analytics-grid">
      <div className="dash-surface p-4 sm:p-5">
        {loading ? <div className="space-y-4"><Skeleton className="h-4 w-36" /><Skeleton className="h-56 w-full" /><Skeleton className="h-3 w-32" /></div> : (
          <EmptyState icon={ChartNoAxesCombined} title={title} description={preview ? 'Connect Firebase to see the expense analytics.' : undefined} />
        )}
      </div>
      {loading && <div className="dash-surface space-y-5 p-4 sm:p-5"><Skeleton className="h-4 w-32" /><Skeleton className="mx-auto size-32 rounded-full" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-4/5" /></div>}
    </div>
  );
}

export default function DashboardPage() {
  const { isFirebaseConfigured } = useAuth();
  const reduced = useReducedMotion();
  const [revision, setRevision] = useState(0);
  const [snapshot, setSnapshot] = useState(null);
  const [dates, setDates] = useState(emptyDates);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let current = true;
    fetchDashboardSummary()
      .then((data) => { if (current) setSnapshot({ revision, data }); })
      .catch(() => { if (current) setSnapshot({ revision, data: null }); });
    return () => { current = false; };
  }, [isFirebaseConfigured, revision]);

  const data = snapshot?.data;
  const sample = data?.sample;
  const busy = isFirebaseConfigured && snapshot?.revision !== revision;
  const initialLoading = busy && !snapshot;
  const metrics = useMemo(() => sample ? summarizeExpenses(sample.records, dates.start, dates.end) : null, [sample, dates]);
  const timeFiltered = Boolean(dates.start || dates.end);
  const retry = () => setRevision((value) => value + 1);
  const canShowCharts = metrics?.count > 0;
  const countCards = [
    { title: 'Registered users', value: data?.usersCount, icon: UsersRound, tone: 'var(--chart-1)' },
    { title: 'Total households', value: data?.groupsCount, icon: House, tone: 'var(--chart-2)' },
    { title: 'Recorded expenses', value: data?.expensesCount, icon: Receipt, tone: 'var(--chart-3)' },
  ];

  return (
    <div className="dashboard-v2 space-y-5 sm:space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div>
          <h1 className="text-[clamp(1.8rem,5vw,2.375rem)] leading-[1.06] font-semibold tracking-[-.065em]">Financial overview</h1>
          <p className="mt-2 text-sm text-muted-foreground">Monitor recorded expenses, households and registrations.</p>
        </div>
        {isFirebaseConfigured && <div className="flex flex-wrap items-center gap-2.5">
          {data?.fetchedAt && (
            <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock3 size={14} aria-hidden="true" /> Updated {formatDate(data.fetchedAt)}
            </p>
          )}
          <Button className="min-h-9 gap-1.5 border-border px-2.5 text-xs shadow-sm" onClick={retry} disabled={busy}>
            <RefreshCw size={14} aria-hidden="true" className={busy ? 'motion-safe:animate-spin' : ''} />{busy ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>}
      </header>
      {busy && <p className="sr-only" role="status">Loading dashboard records</p>}
      {isFirebaseConfigured && !busy && !data?.fetchedAt && <ErrorState title="Dashboard unavailable" message="No dashboard records could be fetched." onRetry={retry} />}
      <m.div
        className="dash-grid" role="group" aria-label="Dashboard metrics"
        initial={reduced ? false : 'hidden'} animate="shown"
        variants={{ shown: { transition: { staggerChildren: reduced ? 0 : .05 } } }}
      >
        <ExpenseVolume sample={sample} metrics={metrics} timeFiltered={timeFiltered} loading={initialLoading} />
        <m.div className="dash-metrics" variants={{ shown: { transition: { staggerChildren: reduced ? 0 : .05 } } }}>
          {countCards.map((metric) => <StatCard key={metric.title} {...metric} loading={initialLoading} variants={entrance} />)}
        </m.div>
      </m.div>

      <section className="space-y-3" aria-labelledby="expense-analytics">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h2 id="expense-analytics" className="text-[20px] leading-tight font-semibold tracking-[-.05em]">Expense analytics</h2>
            {sample && (
              <p className="mt-1 text-xs text-muted-foreground">
                {sample.ordered ? 'Latest ' : 'Limited sample · '}{sample.records.length} {sample.records.length === 1 ? 'expense' : 'expenses'}
                {sample.records.length !== 0 && ' · Date filters apply to this sample'}
              </p>
            )}
          </div>
          {sample && <DateRangeControl value={dates} onChange={setDates} />}
        </div>
        {canShowCharts ? (
          <>
            <Suspense fallback={<ChartPlaceholder loading />}>
              <ExpenseChartGrid months={metrics.months} categories={metrics.categories} />
            </Suspense>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Months without observations may fall outside the sample.
              {metrics.undated > 0 && ' ' + metrics.undated + ' without a valid expense date are excluded from the trend and date filters.'}
            </p>
          </>
        ) : initialLoading ? <ChartPlaceholder loading /> : sample ? (
          <ChartPlaceholder title={timeFiltered ? 'No expenses match these dates' : 'No sampled expenses'} />
        ) : isFirebaseConfigured && data?.fetchedAt ? (
          <ErrorState title="Expense analytics unavailable" message="The expense sample could not be loaded." onRetry={retry} />
        ) : !isFirebaseConfigured && <ChartPlaceholder preview title="Expense analytics unavailable" />}
      </section>
      {data?.fetchedAt && (
        <section className="space-y-3" aria-labelledby="dashboard-activity">
          <h2 id="dashboard-activity" className="text-[20px] font-semibold tracking-[-.05em]">Recent activity</h2>
          <DashboardActivity sample={sample} groups={data.recentGroups} users={data.recentUsers} retry={retry} />
        </section>
      )}
    </div>
  );
}
