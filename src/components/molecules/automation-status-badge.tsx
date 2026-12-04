import {
  AUTOMATION_STATUS_LABELS,
  type AutomationStatus,
} from "@convex/shared/automation";
import { Badge } from "@/components/atoms/badge";

type Variant = React.ComponentProps<typeof Badge>["variant"];

export const AUTOMATION_STATUS_VARIANTS: Record<AutomationStatus, Variant> = {
  queued: "warning",
  delivered: "secondary",
  sent: "success",
  failed: "destructive",
  skipped: "outline",
};

/** Colour-coded outbox status. */
export function AutomationStatusBadge({
  status,
}: {
  status: AutomationStatus;
}) {
  return (
    <Badge variant={AUTOMATION_STATUS_VARIANTS[status]}>
      {AUTOMATION_STATUS_LABELS[status]}
    </Badge>
  );
}
