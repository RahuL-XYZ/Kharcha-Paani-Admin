import Skeleton from './ui/Skeleton';

export default function LoadingState({ message = 'Loading records…', className = '' }) {
  return (
    <div className={`mx-auto w-full max-w-sm px-5 py-8 ${className}`} role="status">
      <div className="space-y-2.5">
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
