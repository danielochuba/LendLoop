import { Label } from "@/components/atoms/label";

type FormFieldProps = React.PropsWithChildren<{
  id: string;
  label: string;
  hint?: string;
}>;

/** Label + control + optional hint, wired together for screen readers. */
export function FormField({ id, label, hint, children }: FormFieldProps) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}
