import { useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { CalendarDays, ChevronDown } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const rangeDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const display = (value) => rangeDate.format(new Date(value + 'T00:00:00Z'));

export default function DateRangeControl({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const invalid = Boolean(draft.start && draft.end && draft.start > draft.end);
  let label = 'All sampled dates';
  if (value.start && value.end) label = display(value.start) + ' – ' + display(value.end);
  else if (value.start) label = 'From ' + display(value.start);
  else if (value.end) label = 'Through ' + display(value.end);

  function apply(event) {
    event.preventDefault();
    if (invalid) return;
    onChange(draft);
    setOpen(false);
  }

  return (
    <Popover.Root open={open} onOpenChange={(next) => { if (next) setDraft(value); setOpen(next); }}>
      <Popover.Trigger asChild>
        <Button className="min-h-10 max-w-full justify-start gap-2 border-border shadow-sm" aria-label={'Expense date range: ' + label}>
          <CalendarDays size={16} aria-hidden="true" className="text-muted-foreground" />
          <span className="min-w-0 text-left text-xs sm:text-[13px]">{label}</span>
          <ChevronDown size={14} aria-hidden="true" className="ml-1 text-muted-foreground" />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} collisionPadding={12} aria-label="Expense date range"
          className="floating-panel z-[80] w-80 max-w-[calc(100vw-24px)] rounded-xl border border-border bg-popover p-4 shadow-overlay">
          <p className="text-sm font-semibold">Expense date range</p>
          <p className="mt-1 text-xs text-muted-foreground">Filters the sampled expenses in India Standard Time.</p>
          <form onSubmit={apply} className="mt-4 space-y-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-secondary-foreground">From
              <Input type="date" className="w-full" value={draft.start} aria-invalid={invalid} aria-describedby={invalid ? 'date-range-error' : undefined}
                onChange={(event) => setDraft({ ...draft, start: event.target.value })} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-secondary-foreground">To
              <Input type="date" className="w-full" value={draft.end} aria-invalid={invalid} aria-describedby={invalid ? 'date-range-error' : undefined}
                onChange={(event) => setDraft({ ...draft, end: event.target.value })} />
            </label>
            {invalid && <p className="text-xs text-error-foreground" role="alert" id="date-range-error">Choose an end date on or after the start date.</p>}
            <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-3">
              <Button variant="quiet" onClick={() => { onChange({ start: '', end: '' }); setOpen(false); }}>Clear</Button>
              <Button type="submit" variant="primary">Apply dates</Button>
            </div>
          </form>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
