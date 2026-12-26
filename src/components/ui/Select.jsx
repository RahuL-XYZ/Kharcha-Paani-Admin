export default function Select({ className = '', ...props }) {
  return (
    <select
      className={`min-h-11 min-w-0 rounded-lg border border-input bg-card px-3 text-sm text-foreground disabled:bg-muted ${className}`}
      {...props}
    />
  );
}
