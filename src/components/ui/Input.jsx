import { cn } from '@/lib/utils';

export default function Input({ className = '', ...props }) {
  return (
    <input
      className={cn('min-h-11 min-w-0 rounded-lg border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground aria-invalid:border-destructive disabled:bg-muted', className)}
      {...props}
    />
  );
}
