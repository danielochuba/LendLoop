type EmptyStateProps = {
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-sm border border-dashed bg-card px-6 py-16 text-center">
      <h2 className="text-2xl">{title}</h2>
      {description && (
        <p className="max-w-md text-muted-foreground">{description}</p>
      )}
      {action}
    </div>
  );
}
