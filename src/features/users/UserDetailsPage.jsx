import { useParams } from 'react-router-dom';
import DetailField from '../../components/DetailField';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingState from '../../components/LoadingState';
import PageHeading from '../../components/PageHeading';
import RecordLink from '../../components/RecordLink';
import RecordStatus from '../../components/RecordStatus';
import Badge from '../../components/ui/Badge';
import { fetchUserById, fetchUserHouseholds } from './usersService';
import { formatDate } from '../../utils/formatters';
import { useRecord } from '../../hooks/useRecord';

export default function UserDetailsPage() {
  const { userId } = useParams();
  const profile = useRecord(fetchUserById, userId);
  const membership = useRecord(fetchUserHouseholds, userId);
  const user = profile.data;
  if (!user) return <RecordStatus title="User details" record={profile} />;

  return (
    <div className="max-w-5xl space-y-5">
      <PageHeading title={user.name || 'Anonymous user'} description="Registered user profile">
        {user.isAdmin && <Badge tone="info">Admin profile</Badge>}
      </PageHeading>
      <section className="panel p-4 sm:p-5" aria-labelledby="user-profile">
        <h2 id="user-profile" className="section-title">Profile details</h2>
        <dl className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailField label="User ID"><code>{user.id}</code></DetailField>
          <DetailField label="Registered email">{user.email || '—'}</DetailField>
          <DetailField label="Registered">{formatDate(user.createdAt)}</DetailField>
        </dl>
      </section>
      <section className="panel p-4 sm:p-5" aria-labelledby="user-households">
        <h2 id="user-households" className="section-title">Associated households</h2>
        {membership.loading && <LoadingState message="Loading memberships…" />}
        {membership.error && <ErrorState title="Memberships unavailable" onRetry={membership.retry} className="mt-3" />}
        {membership.data?.length === 0 && <EmptyState title="No associated households" />}
        {membership.data?.length > 0 && (
          <ul className="mt-3 divide-y divide-border">
            {membership.data.map((group) => (
              <li key={group.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5 text-sm">
                <RecordLink to={'/groups/' + encodeURIComponent(group.id)} className="wrap-break-word">{group.name || 'Unnamed household'}</RecordLink>
                <span className="text-xs text-muted-foreground">Invite code <code>{group.inviteCode || '—'}</code></span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
