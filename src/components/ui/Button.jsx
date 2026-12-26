import { cn } from '@/lib/utils';

const variants = {
  primary: 'border-transparent bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed',
  secondary: 'border-input bg-card text-foreground hover:bg-muted active:bg-pressed',
  quiet: 'border-transparent bg-transparent text-secondary-foreground hover:bg-muted active:bg-pressed',
  destructive: 'border-transparent bg-destructive text-destructive-foreground hover:bg-destructive-hover active:bg-destructive-pressed',
};

export default function Button({ variant = 'secondary', iconOnly = false, className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={cn('inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border text-sm font-semibold transition-[background-color,color,border-color,transform] duration-180 active:not-disabled:scale-[.97] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground', iconOnly ? 'w-11 shrink-0' : 'px-3.5', variants[variant], className)}
      {...props}
    />
  );
}
