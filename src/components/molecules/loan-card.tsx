import { CATEGORY_LABELS, type ToolCategory } from "@convex/shared/tools";
import type { LoanStatus } from "@convex/shared/loans";
import { Card, CardContent, CardFooter } from "@/components/atoms/card";
import type { LoanActivityItem, LoanParty } from "@/lib/activity";
import { formatDateRange } from "@/lib/dates";
import { LoanActivity } from "./loan-activity";
import { LoanStatusBadge } from "./loan-status-badge";
import { TrustedBadge } from "./trusted-badge";

type LoanCardProps = {
  status: LoanStatus;
  startDate: string;
  endDate: string;
  message?: string;
  isOverdue: boolean;
  tool: { name: string; category: ToolCategory };
  counterpart: { name: string; isTrustedLender: boolean };
  /** "Lent by" for the borrower's view, "Requested by" for the owner's. */
  counterpartLabel: string;
  /** Whose dashboard this is; activity lines are phrased for them. */
  viewer: LoanParty;
  activity: LoanActivityItem[];
  now: number | null;
  actions?: React.ReactNode;
};

/** One borrow request or loan, seen by either participant. */
export function LoanCard(props: LoanCardProps) {
  const { tool, counterpart, status, isOverdue, message, actions } = props;

  return (
    <Card>
      <CardContent className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-1">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            {CATEGORY_LABELS[tool.category]}
          </p>
          <h3 className="text-xl font-light">{tool.name}</h3>
          <p className="text-sm">
            {formatDateRange(props.startDate, props.endDate)}
          </p>
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {props.counterpartLabel} {counterpart.name}
            {counterpart.isTrustedLender && <TrustedBadge />}
          </p>
          {message && (
            <blockquote className="mt-2 border-l-2 border-accent pl-3 text-sm italic">
              {message}
            </blockquote>
          )}
          <LoanActivity
            items={props.activity}
            viewer={props.viewer}
            now={props.now}
          />
        </div>
        <LoanStatusBadge status={status} isOverdue={isOverdue} />
      </CardContent>
      {actions && <CardFooter className="gap-2">{actions}</CardFooter>}
    </Card>
  );
}
