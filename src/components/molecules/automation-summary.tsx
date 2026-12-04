import {
  AUTOMATION_STATUSES,
  AUTOMATION_STATUS_LABELS,
  type AutomationStatus,
} from "@convex/shared/automation";
import { cn } from "cn";

type Props = {
  counts: Record<AutomationStatus, number>;
  selected: AutomationStatus | undefined;
  /** Picking the selected tile again clears the filter. */
  onSelect: (status: AutomationStatus | undefined) => void;
};

/** Event counts per status; each tile filters the table below. */
export function AutomationSummary({ counts, selected, onSelect }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {AUTOMATION_STATUSES.map((status) => (
        <button
          key={status}
          type="button"
          aria-pressed={selected === status}
          onClick={() => onSelect(selected === status ? undefined : status)}
          className={cn(
            "grid gap-1 rounded-sm border border-border bg-card p-3 text-left transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            selected === status && "border-primary bg-accent/40",
            status === "failed" && counts.failed > 0 && "border-destructive",
          )}
        >
          <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {AUTOMATION_STATUS_LABELS[status]}
          </span>
          <span
            className={cn(
              "font-heading text-2xl font-light",
              status === "failed" && counts.failed > 0 && "text-destructive",
            )}
          >
            {counts[status]}
          </span>
        </button>
      ))}
    </div>
  );
}
