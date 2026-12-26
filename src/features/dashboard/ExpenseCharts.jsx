import { useId, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { ChartNoAxesCombined, ChartPie, ChevronDown } from 'lucide-react';
import { Area, Bar, CartesianGrid, Cell, ComposedChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import EmptyState from '../../components/EmptyState';
import { formatCurrency } from '../../utils/formatters';
import { categoryVisual } from './categoryVisual';

const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const axisMonth = new Intl.DateTimeFormat('en-IN', { month: 'short', year: '2-digit', timeZone: 'UTC' });
const shortCurrency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: 'compact', maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 1 });
const chartColors = Array.from({ length: 5 }, (_, index) => 'var(--chart-' + (index + 1) + ')');
const axisTick = { fill: 'var(--muted-foreground)', fontSize: 11 };
const dots = { r: 3, fill: 'var(--card)', stroke: 'var(--chart-1)', strokeWidth: 1.9 };

const monthDate = (month) => new Date(month + '-01T00:00:00Z');
const codeFor = (index) => String(Math.floor(index / 12)).padStart(4, '0') + '-' + String(index % 12 + 1).padStart(2, '0');
const shortMonth = (index) => axisMonth.formatToParts(monthDate(codeFor(index)))
  .map(({ type, value }) => type === 'year' ? '’' + value : value).join('');

function trendData(months, useArea) {
  const result = [];
  for (const row of months) {
    const [year, month] = row.month.split('-').map(Number);
    const index = year * 12 + month - 1;
    const previous = result.at(-1);
    if (useArea && previous && index > previous.index + 1) result.push({ index: previous.index + 1, amount: null });
    result.push({ ...row, index });
  }
  return result;
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const title = item.payload?.month ? monthLabel.format(monthDate(item.payload.month)) : item.name || label;
  return <div className="chart-tooltip"><small>{title}</small><strong>{formatCurrency(item.value)}</strong></div>;
}

export function MonthlyTrend({ months }) {
  const fillId = useId();
  const reduced = useReducedMotion();
  const useArea = months.length >= 4;
  const data = trendData(months, useArea);
  const single = months.length === 1;
  const intervalLabel = single ? monthLabel.format(monthDate(months[0].month)) : 'Expense date';
  return (
    <section className="dash-surface flex flex-col p-4 sm:p-5" aria-labelledby="monthly-expenses">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 id="monthly-expenses" className="text-base leading-tight font-semibold tracking-[-.025em]">Monthly expenses</h3>
          <p className="mt-1 text-xs text-muted-foreground">{single ? 'Single recorded period' : 'Recorded expense volume by month'}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-sidebar px-2 py-1 text-[11px] font-medium text-secondary-foreground">
          <span className="size-1.5 rounded-full bg-[var(--chart-1)]" aria-hidden="true" />{intervalLabel}
        </span>
      </div>
      {months.length ? (
        <>
          <div className="chart-area mt-4">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <ComposedChart data={data} margin={{ top: 9, right: 12, left: 0, bottom: 6 }} accessibilityLayer aria-label="Sampled monthly expense amounts">
                <defs>
                  <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity=".27" />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity=".025" />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="4 4" />
                <XAxis
                  {...(useArea ? { type: 'number', dataKey: 'index', domain: ['dataMin', 'dataMax'], allowDecimals: false, tickFormatter: shortMonth }
                    : { dataKey: 'month', tickFormatter: (month) => monthLabel.format(monthDate(month)) })}
                  padding={useArea ? { left: 11, right: 16 } : undefined}
                  tick={axisTick} axisLine={false} tickLine={false} tickMargin={9} minTickGap={15} interval="preserveStartEnd"
                />
                <YAxis tick={axisTick} stroke="var(--border)" axisLine={false} tickLine={false} tickFormatter={shortCurrency.format} width={57} tickCount={5}
                  domain={[(minimum) => Math.min(0, minimum), (maximum) => Math.max(0, maximum)]} />
                {data.some(({ amount }) => amount < 0) && <ReferenceLine y={0} stroke="var(--input)" strokeDasharray="4 4" />}
                <Tooltip content={<ChartTooltip />} cursor={useArea ? { stroke: 'var(--input)', strokeDasharray: '4 4' } : { fill: 'var(--muted)' }} isAnimationActive={!reduced} />
                {useArea ? (
                  <Area type="monotone" dataKey="amount" name="Expense volume" fill={'url(#' + fillId + ')'} stroke="var(--chart-1)" strokeWidth={2.4} dot={dots}
                    activeDot={{ ...dots, r: 5 }} connectNulls={false} isAnimationActive={!reduced} animationDuration={460} />
                ) : (
                  <Bar dataKey="amount" name="Expense volume" maxBarSize={single ? 74 : 60} fill="var(--chart-1)" radius={[6, 6, 0, 0]} isAnimationActive={!reduced} animationDuration={430} />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-auto border-t border-border pt-2.5">
            <details className="group">
              <summary className="flex min-h-7 cursor-pointer list-none items-center justify-between gap-2 rounded-sm text-xs font-semibold text-secondary-foreground">
                Monthly amounts <ChevronDown className="group-open:rotate-180" size={15} aria-hidden="true" />
              </summary>
              <table className="mt-2 w-full text-left text-sm">
                <thead className="text-xs text-muted-foreground"><tr><th scope="col" className="py-2">Month</th><th scope="col" className="py-2 text-right">Expense volume</th></tr></thead>
                <tbody className="divide-y divide-border border-t border-border">
                  {months.map(({ month, amount }) => <tr key={month}><td className="py-2">{monthLabel.format(monthDate(month))}</td><td className="py-2 text-right tabular-nums">{formatCurrency(amount)}</td></tr>)}
                </tbody>
              </table>
            </details>
          </div>
        </>
      ) : <div className="my-auto"><EmptyState icon={ChartNoAxesCombined} title="No dated expenses" description="Monthly totals appear when the sample contains dated records." /></div>}
    </section>
  );
}

export default function ExpenseChartGrid({ months, categories }) {
  return <div className="analytics-grid"><MonthlyTrend months={months} /><CategoryBreakdown categories={categories} /></div>;
}

export function CategoryBreakdown({ categories }) {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(null);
  const [selection, setSelection] = useState(null);
  const total = categories.reduce((sum, { amount }) => sum + amount, 0);
  const relative = total > 0 && categories.every(({ amount }) => amount >= 0);
  const grouped = relative && categories.length > 5;
  const slices = grouped ? [
    ...categories.slice(0, 4),
    { name: 'Remaining categories', id: 'remaining', amount: categories.slice(4).reduce((sum, row) => sum + row.amount, 0) },
  ] : categories;
  const active = hovered ?? selection;
  const activeSlice = slices.find((row) => (row.id || 'category:' + row.name) === active);

  return (
    <section className="dash-surface min-w-0 p-4 sm:p-5" aria-labelledby="expense-categories">
      <h3 id="expense-categories" className="text-base leading-tight font-semibold tracking-[-.025em]">Spend by category</h3>
      <p className="mt-1 text-xs text-muted-foreground">Breakdown of the current expense sample</p>
      {relative ? (
        <div className="relative mx-auto mt-2 h-[156px] w-full max-w-[244px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer aria-label="Share of sampled volume by category">
              <Tooltip content={<ChartTooltip />} isAnimationActive={!reduced} />
              <Pie data={slices} nameKey="name" dataKey="amount" innerRadius={53} outerRadius={73} stroke="var(--card)" strokeWidth={2} startAngle={90} endAngle={-270}
                isAnimationActive={!reduced} animationDuration={440} onMouseEnter={(row) => {
                  const category = row.payload ?? row;
                  setHovered(category.id || 'category:' + category.name);
                }} onMouseLeave={() => setHovered(null)}>
                {slices.map(({ id, name }, index) => (
                  <Cell key={id || name} fill={chartColors[index]} fillOpacity={!activeSlice || activeSlice.name === name ? 1 : .4} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          {!hovered && <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
            <div className="max-w-[99px]">
              <p className="truncate text-[10px] text-muted-foreground">{activeSlice?.name || 'Sample total'}</p>
              <p className="truncate text-[17px] font-semibold tracking-[-.045em] tabular-nums">{shortCurrency.format(activeSlice?.amount ?? total)}</p>
            </div>
          </div>}
        </div>
      ) : categories.length > 0 && <p className="mt-3 text-xs text-muted-foreground">{total === 0 ? 'The sample has zero net volume.' : 'Net amounts are listed below.'}</p>}
      {slices.length === 0 ? <EmptyState icon={ChartPie} title="No category totals" /> : (
        <ul className="mt-1 space-y-0.5">
          {slices.map(({ name, amount, id }, index) => {
            const key = id || 'category:' + name;
            const { Icon, tone } = categoryVisual(name);
            const content = (
              <>
                <span className="category-icon size-6 shrink-0 rounded-md" style={{ '--tone': relative ? chartColors[index] : tone }}><Icon size={13} aria-hidden="true" /></span>
                <span className="min-w-0 flex-1 wrap-break-word text-left text-secondary-foreground">{name}</span>
                <span className="text-right font-semibold tabular-nums">{formatCurrency(amount)}</span>
                {relative && <span className="w-9 shrink-0 text-right text-[11px] text-muted-foreground tabular-nums">{percent.format(amount / total)}</span>}
              </>
            );
            return (
              <li key={key}>
                {relative ? (
                  <button type="button" aria-pressed={selection === key} onClick={() => setSelection(selection === key ? null : key)}
                    onMouseEnter={() => setHovered(key)} onMouseLeave={() => setHovered(null)}
                    className="donut-legend-button flex min-h-8 w-full items-center gap-2 rounded-md px-1 py-0.5 text-xs aria-pressed:bg-muted">
                    {content}
                  </button>
                ) : <div className="flex min-h-8 items-center gap-2 px-1 text-xs">{content}</div>}
              </li>
            );
          })}
        </ul>
      )}
      {grouped && <details className="mt-2 text-xs">
        <summary className="rounded py-1 font-semibold text-secondary-foreground">All category amounts</summary>
        <dl className="mt-1 divide-y divide-border">
          {categories.map(({ name, amount }) => <div key={name} className="flex justify-between gap-2 py-1.5"><dt className="wrap-break-word">{name}</dt><dd className="tabular-nums">{formatCurrency(amount)}</dd></div>)}
        </dl>
      </details>}
    </section>
  );
}
