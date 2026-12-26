export default function DetailField({ label, children, className = '' }) {
  return (
    <div className={'min-w-0 ' + className}>
      <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
      <dd className="mt-1 wrap-break-word text-sm font-medium">{children ?? '—'}</dd>
    </div>
  );
}
