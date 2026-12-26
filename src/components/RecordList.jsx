import { useEffect, useId, useRef, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import DataTable from './DataTable';
import ErrorState from './ErrorState';
import PageHeading from './PageHeading';
import Button from './ui/Button';
import Input from './ui/Input';
import Select from './ui/Select';
import EmptyState from './EmptyState';
import { useAuth } from '../features/auth/useAuth';

const initialHistory = [null];
const collator = new Intl.Collator('en-IN', { numeric: true, sensitivity: 'base' });

export default function RecordList({ title, description, columns, fetchPage, searchFields, filter, emptyTitle, rowKey }) {
  const { isFirebaseConfigured } = useAuth();
  const filterId = useId();
  const [request, setRequest] = useState({ history: initialHistory });
  const [state, setState] = useState(null);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState('');
  const [sort, setSort] = useState(null);
  const pending = useRef(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let current = true;
    if (pending.current?.request !== request) {
      pending.current = { request, response: fetchPage(request.history.at(-1)) };
    }
    pending.current.response.then((result) => {
      if (!current) return;
      setState((previous) => {
        if (request.advance && result.rows.length === 0 && previous?.result) {
          return { ...previous, request, result: { ...previous.result, hasMore: false }, error: false };
        }
        return { request, result, history: result.limited ? initialHistory : request.history, error: false };
      });
    }).catch(() => {
      if (current) setState((previous) => ({ ...previous, request, error: true }));
    });
    return () => { current = false; };
  }, [fetchPage, isFirebaseConfigured, request]);

  const result = state?.result;
  const history = state?.history ?? initialHistory;
  const busy = isFirebaseConfigured && state?.request !== request;
  const term = search.trim().toLocaleLowerCase();
  const options = filter && [...new Set([selected, ...(result?.rows.map(filter.value) ?? [])].filter(Boolean))].sort(collator.compare);
  const rows = (result?.rows ?? []).filter((row) =>
    (!term || searchFields(row).some((value) => String(value ?? '').toLocaleLowerCase().includes(term))) &&
    (!selected || filter.value(row) === selected)
  );
  const sortColumn = columns.find((column) => column.key === sort?.key);
  if (sortColumn) {
    const multiplier = sort.direction === 'ascending' ? 1 : -1;
    rows.sort((a, b) => {
      const first = sortColumn.sort(a);
      const second = sortColumn.sort(b);
      const order = typeof first === 'number' && typeof second === 'number' ? first - second : collator.compare(first ?? '', second ?? '');
      return order * multiplier;
    });
  }

  function selectSort(key) {
    setSort((previous) => {
      if (previous?.key !== key) return { key, direction: 'ascending' };
      if (previous.direction === 'ascending') return { key, direction: 'descending' };
      return null;
    });
  }

  const pagination = result && {
    page: history.length,
    limited: result.limited,
    hasPrevious: history.length > 1,
    hasNext: result.hasMore && Boolean(result.lastVisible),
    previous: () => setRequest({ history: history.slice(0, -1) }),
    next: () => setRequest({ history: [...history, result.lastVisible], advance: true }),
  };

  return (
    <div className="space-y-5">
      <PageHeading title={title} description={description}>
        <Button onClick={() => setRequest({ history })} disabled={busy || !isFirebaseConfigured}>
          <RefreshCw size={16} aria-hidden="true" />{busy && result ? 'Refreshing…' : 'Refresh'}
        </Button>
      </PageHeading>
      {!isFirebaseConfigured ? <div className="panel"><EmptyState title="Records unavailable in preview" description="Connect Firebase to view this directory." /></div> : (
        <>
          <div className="flex flex-wrap items-end gap-2.5">
            <label className="flex min-w-0 grow flex-col gap-1 text-xs font-semibold text-secondary-foreground sm:max-w-sm">
              {result?.limited ? 'Search expense sample' : 'Search this page'}
              <span className="relative">
                <Search size={17} aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3 text-muted-foreground" />
                <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full pl-9" placeholder="Search records" />
              </span>
            </label>
            {filter && (
              <div className="flex min-w-0 flex-col gap-1">
                <label htmlFor={filterId} className="text-xs font-semibold text-secondary-foreground">{filter.label}</label>
                <Select id={filterId} value={selected} onChange={(event) => setSelected(event.target.value)} className="max-w-48">
                  <option value="">{filter.allLabel}</option>
                  {options.map((option) => <option key={option} value={option}>{option}</option>)}
                </Select>
              </div>
            )}
            {(search || selected || sort) && <Button variant="quiet" onClick={() => { setSearch(''); setSelected(''); setSort(null); }}>Clear</Button>}
          </div>
          {result?.limited && <p className="rounded-lg bg-warning px-3 py-2 text-sm text-warning-foreground">Showing up to 50 expenses while the ordered ledger is unavailable. Search and sort apply to this sample.</p>}
          {state?.error && <ErrorState title="Unable to load records" onRetry={busy ? undefined : () => setRequest({ ...request })} />}
          {(!state?.error || result) && <DataTable
            label={title} columns={columns} data={rows} rowKey={rowKey}
            loading={busy && !result} busy={busy} sort={sort} onSort={selectSort} pagination={pagination}
            emptyTitle={term || selected ? 'No matching records on this page' : emptyTitle}
          />}
        </>
      )}
    </div>
  );
}
