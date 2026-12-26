import { useParams } from 'react-router-dom';
import * as Tabs from '@radix-ui/react-tabs';
import DataTable from '../../components/DataTable';
import DetailField from '../../components/DetailField';
import ErrorState from '../../components/ErrorState';
import PageHeading from '../../components/PageHeading';
import RecordLink from '../../components/RecordLink';
import RecordStatus from '../../components/RecordStatus';
import Badge from '../../components/ui/Badge';
import { useRecord } from '../../hooks/useRecord';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { fetchGroupById, fetchGroupExpenses, fetchGroupMembers, fetchGroupSettlements } from './groupsService';

const memberColumns = [
  { key: 'name', label: 'Member', render: (row) => (
    <div className="min-w-32"><RecordLink to={'/users/' + encodeURIComponent(row.id)}>{row.name || 'Member'}</RecordLink>
      <p className="wrap-break-word text-xs text-muted-foreground">{row.email || row.id}</p></div>
  ) },
  { key: 'role', label: 'Role', render: (row) => row.role ? <Badge tone={row.role === 'owner' ? 'info' : 'neutral'}><span className="capitalize">{row.role}</span></Badge> : '—' },
];

const settlementColumns = [
  { key: 'fromUser', label: 'From', render: (row) => <code className="text-xs">{row.fromUser || '—'}</code> },
  { key: 'toUser', label: 'To', render: (row) => <code className="text-xs">{row.toUser || '—'}</code> },
  { key: 'amount', label: 'Amount', right: true, render: (row) => <span className="whitespace-nowrap font-semibold">{formatCurrency(row.amount)}</span> },
  { key: 'status', label: 'Status', render: (row) => row.status
    ? <Badge tone={row.status === 'completed' ? 'positive' : 'neutral'}><span className="capitalize">{row.status}</span></Badge> : '—' },
  { key: 'createdAt', label: 'Recorded', render: (row) => <span className="whitespace-nowrap">{formatDate(row.createdAt)}</span> },
];

function HouseholdRecords({ record, label, columns, limited }) {
  if (record.error) return <ErrorState title={label + ' unavailable'} onRetry={record.retry} />;
  return (
    <div className="space-y-2">
      {limited && <p className="text-sm text-muted-foreground">Latest 50 records at most, by creation date.</p>}
      <DataTable label={label} columns={columns} data={record.data || []} loading={record.loading} emptyTitle={'No ' + label.toLowerCase() + ' recorded'} />
    </div>
  );
}

export default function GroupDetailsPage() {
  const { groupId } = useParams();
  const household = useRecord(fetchGroupById, groupId);
  const members = useRecord(fetchGroupMembers, groupId);
  const expenses = useRecord(fetchGroupExpenses, groupId);
  const settlements = useRecord(fetchGroupSettlements, groupId);
  const group = household.data;
  if (!group) return <RecordStatus title="Group details" record={household} />;

  const expenseColumns = [
    { key: 'title', label: 'Expense', render: (row) => (
      <RecordLink to={'/expenses/' + encodeURIComponent(row.id) + '?householdId=' + encodeURIComponent(groupId)}>{row.title || 'Untitled expense'}</RecordLink>
    ) },
    { key: 'amount', label: 'Amount', right: true, render: (row) => <span className="whitespace-nowrap font-semibold">{formatCurrency(row.amount)}</span> },
    { key: 'category', label: 'Category', render: (row) => row.category || 'Other' },
    { key: 'paidBy', label: 'Payer ID', render: (row) => <code className="text-xs">{row.paidBy || '—'}</code> },
    { key: 'participants', label: 'Participants', right: true, render: (row) => row.participants?.length ?? '—' },
    { key: 'date', label: 'Expense date', render: (row) => <span className="whitespace-nowrap">{formatDate(row.date || row.createdAt)}</span> },
  ];
  const views = [
    { value: 'expenses', label: 'Expenses', record: expenses, columns: expenseColumns, limited: true },
    { value: 'members', label: 'Members', record: members, columns: memberColumns },
    { value: 'settlements', label: 'Settlements', record: settlements, columns: settlementColumns, limited: true },
  ];
  const volume = expenses.data?.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);

  return (
    <div className="max-w-6xl space-y-5">
      <PageHeading title={group.name || 'Unnamed household'} description="Household profile and records">
        {typeof group.isActive === 'boolean' && <Badge tone={group.isActive ? 'positive' : 'neutral'}>{group.isActive ? 'Active' : 'Inactive'}</Badge>}
      </PageHeading>
      <section className="panel p-4 sm:p-5" aria-labelledby="household-summary">
        <h2 id="household-summary" className="section-title">Household summary</h2>
        <dl className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <DetailField label="Category">{group.category || 'General'}</DetailField>
          <DetailField label="Invite code"><code>{group.inviteCode || '—'}</code></DetailField>
          <DetailField label="Created">{formatDate(group.createdAt)}</DetailField>
          <DetailField label="Volume in loaded expenses">{volume == null ? (expenses.loading ? 'Loading…' : 'Unavailable') : <span className="tabular-nums">{formatCurrency(volume)}</span>}</DetailField>
        </dl>
      </section>
      <Tabs.Root key={groupId} defaultValue="expenses" className="space-y-3">
        <Tabs.List aria-label="Household records" className="flex flex-wrap gap-1 border-b border-border">
          {views.map(({ value, label, record }) => (
            <Tabs.Trigger key={value} value={value} className="min-h-11 rounded-t-md border-b-2 border-transparent px-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted data-[state=active]:border-accent-foreground data-[state=active]:text-accent-foreground sm:px-3.5">
              {label}{record.data ? ' (' + record.data.length + ')' : ''}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {views.map(({ value, label, record, columns, limited }) => (
          <Tabs.Content key={value} value={value} className="rounded-lg">
            <HouseholdRecords label={label} record={record} columns={columns} limited={limited} />
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </div>
  );
}
