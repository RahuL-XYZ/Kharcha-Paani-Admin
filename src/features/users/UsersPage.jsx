import RecordList from '../../components/RecordList';
import RecordLink from '../../components/RecordLink';
import Badge from '../../components/ui/Badge';
import { formatDate, timestampValue } from '../../utils/formatters';
import { fetchUsers } from './usersService';

const columns = [
  {
    key: 'name', label: 'User', sort: (row) => row.name || '',
    render: (row) => (
      <div className="flex min-w-40 items-center gap-3">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">{(row.name || row.email || 'U').charAt(0).toUpperCase()}</span>
        <div className="min-w-0">
          <RecordLink to={'/users/' + encodeURIComponent(row.id)}>{row.name || 'Anonymous user'}</RecordLink>
          <p className="max-w-64 wrap-break-word text-xs text-muted-foreground">{row.email || 'No email recorded'}</p>
        </div>
      </div>
    ),
  },
  {
    key: 'id', label: 'User ID', render: (row) => <code className="block min-w-32 max-w-64 wrap-break-word text-xs text-secondary-foreground">{row.id}</code>,
  },
  {
    key: 'role', label: 'Profile role', render: (row) => row.isAdmin ? <Badge tone="info">Admin</Badge> : <span className="text-muted-foreground">—</span>,
  },
  {
    key: 'createdAt', label: 'Registered', sort: (row) => timestampValue(row.createdAt),
    render: (row) => <span className="whitespace-nowrap text-secondary-foreground">{formatDate(row.createdAt)}</span>,
  },
];

async function page(cursor) {
  const result = await fetchUsers({ pageSize: 10, cursor });
  return { ...result, rows: result.users };
}

export default function UsersPage() {
  return <RecordList title="Users" description="Review registered profiles and household memberships." columns={columns} fetchPage={page} searchFields={(row) => [row.name, row.email, row.id]} emptyTitle="No registered users" />;
}
