import { Link } from 'react-router-dom';

export default function RecordLink({ to, children, className = '' }) {
  return <Link to={to} className={'inline-flex min-h-6 items-center rounded-sm font-semibold text-accent-foreground underline-offset-4 hover:underline ' + className}>{children}</Link>;
}
