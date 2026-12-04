type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: React.ReactNode;
};

/** Page title with the parent brand's short accent rule above it. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-2">
        <span aria-hidden="true" className="block h-0.5 w-10 bg-accent" />
        <h1 className="text-4xl">{title}</h1>
        {description && (
          <p className="max-w-2xl text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </header>
  );
}
