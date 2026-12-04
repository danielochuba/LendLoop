import { LOAN_STATUS_LABELS, type LoanStatus } from "@convex/shared/loans";
import { Badge } from "@/components/atoms/badge";

type Variant = React.ComponentProps<typeof Badge>["variant"];

const VARIANTS: Record<LoanStatus, Variant> = {
  pending: "warning",
  approved: "success",
  declined: "destructive",
  cancelled: "outline",
  returned: "secondary",
};

type Props = { status: LoanStatus; isOverdue?: boolean };

/** Colour-coded loan status; overdue overrides "On loan". */
export function LoanStatusBadge({ status, isOverdue }: Props) {
  if (isOverdue) return <Badge variant="destructive">Overdue</Badge>;
  return <Badge variant={VARIANTS[status]}>{LOAN_STATUS_LABELS[status]}</Badge>;
}
