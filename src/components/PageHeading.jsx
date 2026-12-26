export default function PageHeading({ title, description, children }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 sm:items-center">
      <div className="min-w-0 wrap-break-word">
        <h1 className="page-title">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </header>
  );
}
