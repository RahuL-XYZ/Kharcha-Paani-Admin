import RecordList from '../../components/RecordList';
import RecordLink from '../../components/RecordLink';
import { formatCurrency, formatDate, timestampValue } from '../../utils/formatters';
import { fetchAllExpenses } from './expensesService';

const columns = [
  {
    key: 'title', label: 'Expense', sort: (row) => row.title || '',
    render: (row) => (
      <div className="min-w-36">
        <RecordLink to={'/expenses/' + encodeURIComponent(row.id) + '?householdId=' + encodeURIComponent(row.householdId || '')}>{row.title || 'Untitled expense'}</RecordLink>
        <p className="text-xs text-muted-foreground">{row.category || 'Other'}</p>
      </div>
    ),
  },
  {
    key: 'amount', label: 'Amount', right: true, sort: (row) => Number(row.amount) || 0,
    render: (row) => <span className="font-semibold whitespace-nowrap">{formatCurrency(row.amount)}</span>,
  },
  {
    key: 'groupName', label: 'Household', render: (row) => row.householdId
      ? <RecordLink to={'/groups/' + encodeURIComponent(row.householdId)}>{row.groupName}</RecordLink>
      : row.groupName,
  },
  {
    key: 'participants', label: 'Split', render: (row) => (
      <span className="whitespace-nowrap text-secondary-foreground"><span className="capitalize">{row.splitType || 'Equal'}</span> · {row.participants?.length ?? '—'}</span>
    ),
  },
  {
    key: 'date', label: 'Expense date', sort: (row) => timestampValue(row.date || row.createdAt),
    render: (row) => <span className="whitespace-nowrap text-secondary-foreground">{formatDate(row.date || row.createdAt)}</span>,
  },
];

async function page(cursor) {
  const result = await fetchAllExpenses({ pageSize: 15, cursor });
  return { ...result, rows: result.expenses };
}

export default function ExpensesPage() {
  return (
    <RecordList
      title="Expenses" description="Review recorded expense transactions across households."
      columns={columns} fetchPage={page} searchFields={(row) => [row.title, row.groupName, row.category || 'Other', row.id]}
      filter={{ label: 'Category', allLabel: 'All categories', value: (row) => row.category || 'Other' }}
      rowKey={(row) => (row.householdId || '') + '/' + row.id} emptyTitle="No expense records found"
    />
  );
}
