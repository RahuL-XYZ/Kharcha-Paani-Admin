import { AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="panel w-full max-w-md">
        <h1 className="sr-only">Page not found</h1>
        <EmptyState icon={AlertCircle} title="Page not found" description="The requested admin page or record does not exist." action={
          <Link to="/dashboard" className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Return to dashboard</Link>
        } />
      </div>
    </main>
  );
}
