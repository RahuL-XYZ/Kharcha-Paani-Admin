import { ArrowDown, ArrowDownUp, ArrowUp, ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './ui/Button';
import EmptyState from './EmptyState';
import LoadingState from './LoadingState';

export default function DataTable({
  label, columns, data, rowKey = (row) => row.id, loading, busy, emptyTitle, pagination, sort, onSort,
}) {
  return (
    <div className="panel" aria-busy={busy || loading || undefined}>
      <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto rounded-t-xl outline-offset-[-2px]">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{label}</caption>
          <thead className="border-b border-border bg-muted text-xs font-semibold text-secondary-foreground">
            <tr>
              {columns.map((column) => {
                const direction = sort?.key === column.key ? sort.direction : null;
                const SortIcon = direction === 'ascending' ? ArrowUp : direction === 'descending' ? ArrowDown : ArrowDownUp;
                return (
                  <th key={column.key} scope="col" aria-sort={direction || undefined} className={'px-4 py-2 ' + (column.right ? 'text-right' : '')}>
                    {column.sort && onSort ? (
                      <button type="button" onClick={() => onSort(column.key)} className="inline-flex min-h-9 items-center gap-1.5 rounded-sm whitespace-nowrap hover:text-foreground">
                        {column.label} <SortIcon size={13} aria-hidden="true" />
                      </button>
                    ) : <span className="block py-2 leading-5">{column.label}</span>}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(loading || data.length === 0) ? (
              <tr><td colSpan={columns.length}>{loading ? <LoadingState /> : <EmptyState title={emptyTitle} />}</td></tr>
            ) : data.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-muted/60 focus-within:bg-muted/60">
                {columns.map((column) => (
                  <td key={column.key} className={'px-4 py-3 ' + (column.right ? 'text-right tabular-nums ' : '') + (column.className || '')}>
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5 text-sm text-muted-foreground">
          <span role="status">{pagination.limited ? 'Limited expense sample' : 'Page ' + pagination.page} · {data.length} shown</span>
          {!pagination.limited && (
            <nav aria-label="Pagination" className="flex flex-wrap gap-1.5">
              <Button variant="quiet" onClick={pagination.previous} disabled={!pagination.hasPrevious || busy}><ChevronLeft size={16} aria-hidden="true" />Previous</Button>
              <Button variant="quiet" onClick={pagination.next} disabled={!pagination.hasNext || busy}>Next<ChevronRight size={16} aria-hidden="true" /></Button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
