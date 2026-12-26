import RecordList from '../../components/RecordList';
import RecordLink from '../../components/RecordLink';
import Badge from '../../components/ui/Badge';
import { formatDate, timestampValue } from '../../utils/formatters';
import { fetchGroups } from './groupsService';

const columns = [
  {
    key: 'name', label: 'Household', sort: (row) => row.name || '',
    render: (row) => (
      <div className="min-w-36">
        <RecordLink to={'/groups/' + encodeURIComponent(row.id)}>{row.name || 'Unnamed household'}</RecordLink>
        <p className="text-xs text-muted-foreground">{row.category || 'General'}</p>
      </div>
    ),
  },
  { key: 'inviteCode', label: 'Invite code', render: (row) => <code className="text-xs text-secondary-foreground">{row.inviteCode || '—'}</code> },
  { key: 'members', label: 'Members', right: true, sort: (row) => row.memberIds?.length ?? row.memberCount ?? 0, render: (row) => row.memberIds?.length ?? row.memberCount ?? '—' },
  {
    key: 'status', label: 'Status', render: (row) => {
      if (row.isActive === true) return <Badge tone="positive">Active</Badge>;
      if (row.isActive === false) return <Badge>Inactive</Badge>;
      return <span className="whitespace-nowrap text-muted-foreground">—</span>;
    },
  },
  {
    key: 'createdAt', label: 'Created', sort: (row) => timestampValue(row.createdAt),
    render: (row) => <span className="whitespace-nowrap text-secondary-foreground">{formatDate(row.createdAt)}</span>,
  },
];

async function page(cursor) {
  const result = await fetchGroups({ pageSize: 10, cursor });
  return { ...result, rows: result.groups };
}

export default function GroupsPage() {
  return <RecordList title="Groups" description="Inspect households, member directories and shared ledgers." columns={columns} fetchPage={page} searchFields={(row) => [row.name, row.inviteCode, row.category, row.id]} emptyTitle="No households found" />;
}
