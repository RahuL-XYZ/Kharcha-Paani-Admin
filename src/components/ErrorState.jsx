import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from './ui/Button';

export default function ErrorState({
  title = 'Something went wrong',
  message = 'The records could not be loaded.',
  onRetry,
  className = '',
}) {
  return (
    <div className={`rounded-xl bg-error p-4 text-error-foreground ${className}`}>
      <div role="alert" className="flex items-start gap-2.5">
        <AlertCircle size={18} className="mt-0.5" aria-hidden="true" />
        <div className="min-w-0 wrap-break-word">
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-0.5 text-sm">{message}</p>
        </div>
      </div>
      {onRetry && <Button className="mt-3" onClick={onRetry}><RefreshCw size={16} aria-hidden="true" />Retry</Button>}
    </div>
  );
}
