import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title = 'No records', description, action }) {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      <span className="grid size-10 place-items-center rounded-lg bg-muted text-secondary-foreground"><Icon size={19} aria-hidden="true" /></span>
      <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
