import { useMemo, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import Button from '../../components/ui/Button';

const istDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const shortDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const monthTitleFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toIsoDate(year, monthIndex, day) {
  const d = new Date(Date.UTC(year, monthIndex, day));
  return [
    String(d.getUTCFullYear()).padStart(4, '0'),
    String(d.getUTCMonth() + 1).padStart(2, '0'),
    String(d.getUTCDate()).padStart(2, '0'),
  ].join('-');
}

function parseIso(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatDisplay(iso) {
  const d = parseIso(iso);
  return d ? shortDateFormatter.format(d) : '';
}

function getTodayIsoIST() {
  const parts = Object.fromEntries(
    istDateFormatter.formatToParts(new Date()).map(({ type, value }) => [type, value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function addDaysIso(iso, delta) {
  const d = parseIso(iso);
  d.setUTCDate(d.getUTCDate() + delta);
  return toIsoDate(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function buildCalendarDays(year, monthIndex) {
  const firstDayOfWeek = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const daysInPrevMonth = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();

  const cells = [];
  for (let i = firstDayOfWeek - 1; i >= 0; i -= 1) {
    const day = daysInPrevMonth - i;
    cells.push({ iso: toIsoDate(year, monthIndex - 1, day), day, outside: true });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ iso: toIsoDate(year, monthIndex, day), day, outside: false });
  }
  const remaining = (7 - (cells.length % 7)) % 7;
  for (let day = 1; day <= remaining; day += 1) {
    cells.push({ iso: toIsoDate(year, monthIndex + 1, day), day, outside: true });
  }
  return cells;
}

function getInitialViewMonth(draft, fallbackIso) {
  const anchor = parseIso(draft.start || draft.end || fallbackIso);
  return { year: anchor.getUTCFullYear(), month: anchor.getUTCMonth() };
}

export default function DateRangeControl({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [activeField, setActiveField] = useState('start');
  const [hoverIso, setHoverIso] = useState(null);
  const todayIso = useMemo(() => getTodayIsoIST(), []);
  const [view, setView] = useState(() => getInitialViewMonth(value, todayIso));

  const presets = useMemo(() => {
    const [ty, tm] = todayIso.split('-').map(Number);
    const thisMonthStart = toIsoDate(ty, tm - 1, 1);
    const lastMonthStart = toIsoDate(ty, tm - 2, 1);
    const lastMonthEnd = toIsoDate(ty, tm - 1, 0);
    return [
      { label: 'Last 7d', start: addDaysIso(todayIso, -6), end: todayIso },
      { label: 'Last 30d', start: addDaysIso(todayIso, -29), end: todayIso },
      { label: 'This mo', start: thisMonthStart, end: todayIso },
      { label: 'Last mo', start: lastMonthStart, end: lastMonthEnd },
    ];
  }, [todayIso]);

  const calendarDays = useMemo(() => buildCalendarDays(view.year, view.month), [view.year, view.month]);
  const monthLabel = monthTitleFormatter.format(new Date(Date.UTC(view.year, view.month, 1)));

  let triggerLabel = 'All sampled dates';
  if (value.start && value.end) triggerLabel = `${formatDisplay(value.start)} – ${formatDisplay(value.end)}`;
  else if (value.start) triggerLabel = `From ${formatDisplay(value.start)}`;
  else if (value.end) triggerLabel = `Through ${formatDisplay(value.end)}`;

  function handleOpenChange(next) {
    if (next) {
      setDraft(value);
      setActiveField(value.start && !value.end ? 'end' : 'start');
      setView(getInitialViewMonth(value, todayIso));
      setHoverIso(null);
    }
    setOpen(next);
  }

  function shiftMonth(delta) {
    setView((prev) => {
      const next = new Date(Date.UTC(prev.year, prev.month + delta, 1));
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() };
    });
  }

  function handleDayClick(iso, outside) {
    if (outside) {
      const d = parseIso(iso);
      setView({ year: d.getUTCFullYear(), month: d.getUTCMonth() });
    }

    if (activeField === 'start') {
      const keepEnd = draft.end && iso <= draft.end;
      setDraft({ start: iso, end: keepEnd ? draft.end : '' });
      setActiveField('end');
      return;
    }

    // activeField === 'end'
    if (draft.start && iso < draft.start) {
      // Swap gracefully if user clicks an earlier date while picking "To"
      setDraft({ start: iso, end: draft.start });
    } else {
      setDraft({ ...draft, end: iso });
    }
    setActiveField('start');
  }

  function applyPreset(preset) {
    setDraft({ start: preset.start, end: preset.end });
    setView(getInitialViewMonth({ start: preset.end }, todayIso));
    setActiveField('start');
  }

  function apply(event) {
    event.preventDefault();
    if (draft.start && draft.end && draft.start > draft.end) return;
    onChange(draft);
    setOpen(false);
  }

  // Preview range bounds for smooth hover feedback
  let previewStart = draft.start;
  let previewEnd = draft.end;
  if (activeField === 'end' && draft.start && !draft.end && hoverIso) {
    if (hoverIso >= draft.start) {
      previewEnd = hoverIso;
    } else {
      previewStart = hoverIso;
      previewEnd = draft.start;
    }
  }

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger asChild>
        <Button
          className="min-h-10 max-w-full justify-start gap-2 border-border shadow-sm"
          aria-label={`Expense date range: ${triggerLabel}`}
        >
          <CalendarDays size={16} aria-hidden="true" className="text-muted-foreground" />
          <span className="min-w-0 text-left text-xs sm:text-[13px]">{triggerLabel}</span>
          <ChevronDown size={14} aria-hidden="true" className="ml-1 text-muted-foreground" />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="end"
          sideOffset={8}
          collisionPadding={12}
          aria-label="Expense date range"
          className="floating-panel z-[80] flex max-h-[var(--radix-popover-content-available-height)] w-[min(510px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-border bg-popover shadow-overlay"
        >
          <form onSubmit={apply} className="flex min-h-0 flex-1 flex-col sm:flex-row">
            {/* Left column: title, From/To cards, presets, and always-visible actions */}
            <div className="flex shrink-0 flex-col justify-between gap-3 border-b border-border p-3.5 sm:w-[214px] sm:border-r sm:border-b-0">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13.5px] font-semibold tracking-tight text-foreground">Date range</p>
                    <p className="text-[11px] text-muted-foreground">India Standard Time</p>
                  </div>
                  {(draft.start || draft.end) && (
                    <button
                      type="button"
                      onClick={() => { setDraft({ start: '', end: '' }); setActiveField('start'); }}
                      aria-label="Reset dates"
                      className="inline-flex h-6 items-center gap-0.5 rounded-md px-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <X size={12} aria-hidden="true" />
                      Reset
                    </button>
                  )}
                </div>

                {/* Whole-field clickable From / To range buttons */}
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-1" role="group" aria-label="Selected date range">
                  {[
                    { key: 'start', label: 'From', value: draft.start },
                    { key: 'end', label: 'To', value: draft.end },
                  ].map((field) => {
                    const isActive = activeField === field.key;
                    return (
                      <button
                        key={field.key}
                        type="button"
                        onClick={() => {
                          setActiveField(field.key);
                          if (field.value) setView(getInitialViewMonth({ start: field.value }, todayIso));
                        }}
                        aria-pressed={isActive}
                        className={
                          'flex flex-col items-start rounded-xl border px-2.5 py-1.5 text-left transition-all ' +
                          (isActive
                            ? 'border-ring bg-accent/60 ring-2 ring-ring/20'
                            : 'border-border bg-card hover:bg-muted/60')
                        }
                      >
                        <span className={'text-[10px] font-semibold tracking-wide uppercase ' + (isActive ? 'text-accent-foreground' : 'text-muted-foreground')}>
                          {field.label}
                        </span>
                        <span className={'mt-0.5 text-[12.5px] font-semibold tabular-nums ' + (field.value ? 'text-foreground' : 'text-muted-foreground font-normal')}>
                          {field.value ? formatDisplay(field.value) : 'Select date'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Quick presets */}
                <div className="grid grid-cols-4 gap-1 sm:grid-cols-2" role="group" aria-label="Quick date presets">
                  {presets.map((preset) => {
                    const selected = draft.start === preset.start && draft.end === preset.end;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={
                          'rounded-lg border px-2 py-1 text-center text-[11px] font-medium whitespace-nowrap transition-colors ' +
                          (selected
                            ? 'border-ring/40 bg-accent text-accent-foreground'
                            : 'border-border bg-card text-secondary-foreground hover:bg-muted hover:text-foreground')
                        }
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Desktop actions (pinned at bottom of left column, always visible) */}
              <div className="hidden items-center justify-between gap-2 border-t border-border pt-2.5 sm:flex">
                <Button
                  variant="quiet"
                  className="min-h-8 px-2.5 text-xs"
                  onClick={() => { onChange({ start: '', end: '' }); setOpen(false); }}
                >
                  Clear
                </Button>
                <Button type="submit" variant="primary" className="min-h-8 px-3.5 text-xs">
                  Apply dates
                </Button>
              </div>
            </div>

            {/* Right column: modern calendar grid */}
            <div className="min-h-0 flex-1 overflow-y-auto p-3" onMouseLeave={() => setHoverIso(null)}>
              <div className="mb-1.5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Previous month"
                  className="grid size-7 place-items-center rounded-lg text-secondary-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                </button>
                <span className="text-[13px] font-semibold text-foreground">{monthLabel}</span>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label="Next month"
                  className="grid size-7 place-items-center rounded-lg text-secondary-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-y-0.5 text-center" role="group" aria-label={monthLabel}>
                {WEEKDAYS.map((day) => (
                  <div key={day} className="py-1 text-[10px] font-semibold text-muted-foreground" aria-hidden="true">
                    {day}
                  </div>
                ))}

                {calendarDays.map(({ iso, day, outside }) => {
                  const isStart = draft.start === iso;
                  const isEnd = draft.end === iso;
                  const isSelected = isStart || isEnd;
                  const isPreviewStart = previewStart === iso;
                  const isPreviewEnd = previewEnd === iso;
                  const inRange = Boolean(previewStart && previewEnd && iso > previewStart && iso < previewEnd);
                  const isToday = iso === todayIso;

                  let wrapperClass = '';
                  if (inRange) wrapperClass = 'bg-accent';
                  else if (isPreviewStart && previewEnd && previewEnd > previewStart) wrapperClass = 'bg-gradient-to-r from-transparent to-accent rounded-l-lg';
                  else if (isPreviewEnd && previewStart && previewEnd > previewStart) wrapperClass = 'bg-gradient-to-l from-transparent to-accent rounded-r-lg';

                  let buttonClass = 'relative mx-auto grid size-8 place-items-center rounded-lg text-[12px] tabular-nums transition-colors ';
                  if (isSelected) {
                    buttonClass += 'bg-primary font-semibold text-primary-foreground shadow-xs';
                  } else if (inRange) {
                    buttonClass += 'font-medium text-accent-foreground hover:bg-primary/15';
                  } else if (outside) {
                    buttonClass += 'text-muted-foreground/50 hover:bg-muted hover:text-foreground';
                  } else {
                    buttonClass += 'font-medium text-foreground hover:bg-muted';
                  }

                  return (
                    <div key={iso} className={wrapperClass}>
                      <button
                        type="button"
                        onClick={() => handleDayClick(iso, outside)}
                        onMouseEnter={() => setHoverIso(iso)}
                        aria-label={formatDisplay(iso)}
                        aria-pressed={isSelected}
                        aria-current={isToday ? 'date' : undefined}
                        className={buttonClass}
                      >
                        {day}
                        {isToday && !isSelected && (
                          <span aria-hidden="true" className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-primary" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile sticky footer (always visible on small screens) */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border bg-popover px-3.5 py-2.5 sm:hidden">
              <Button
                variant="quiet"
                className="min-h-9 px-3 text-xs"
                onClick={() => { onChange({ start: '', end: '' }); setOpen(false); }}
              >
                Clear
              </Button>
              <Button type="submit" variant="primary" className="min-h-9 px-4 text-xs">
                Apply dates
              </Button>
            </div>
          </form>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
