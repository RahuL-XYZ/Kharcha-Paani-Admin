import { m } from 'motion/react';
import NumberTicker from './ui/NumberTicker';
import Skeleton from './ui/Skeleton';

const formatCount = new Intl.NumberFormat('en-IN').format;

export default function StatCard({ title, value, icon: Icon, tone, loading, variants }) {
  return (
    <m.article className="dash-surface dash-metric" variants={variants}>
      <div className="metric-icon" style={{ '--tone': tone }}><Icon size={17} strokeWidth={1.8} aria-hidden="true" /></div>
      <h2 className="mt-2 min-h-9 text-xs leading-[1.38] font-medium text-secondary-foreground sm:mt-3 sm:min-h-6 sm:text-[13px]">{title}</h2>
      <div className="mt-auto">
        {loading ? <Skeleton className="my-1 h-7 w-14 max-w-full" /> : (
          <p className={'wrap-break-word font-semibold tracking-[-.05em] tabular-nums ' + (value == null ? 'text-xs leading-7 text-muted-foreground sm:text-base' : 'text-[26px] leading-8 sm:text-[32px] sm:leading-9')}>
            {value == null ? 'Unavailable' : <NumberTicker value={value} format={formatCount} />}
          </p>
        )}
        <p className="mt-0.5 text-[11px] font-medium text-muted-foreground sm:mt-1 sm:text-xs">All time</p>
      </div>
    </m.article>
  );
}
