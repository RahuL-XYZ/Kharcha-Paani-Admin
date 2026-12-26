export default function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`skeleton-surface rounded-md bg-muted ${className}`} />;
}
