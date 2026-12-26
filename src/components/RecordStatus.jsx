import ErrorState from './ErrorState';
import LoadingState from './LoadingState';
import PageHeading from './PageHeading';

export default function RecordStatus({ title, record }) {
  return (
    <div className="space-y-5">
      <PageHeading title={title} />
      {record.loading ? <div className="panel"><LoadingState /></div> : <ErrorState
        title={record.error ? 'Record unavailable' : record.configured ? 'Record not found' : 'Records unavailable in preview'}
        message={record.error ? 'The requested record could not be loaded.' : record.configured ? 'The requested record does not exist.' : 'Connect Firebase to view this record.'}
        onRetry={record.error ? record.retry : undefined}
      />}
    </div>
  );
}
