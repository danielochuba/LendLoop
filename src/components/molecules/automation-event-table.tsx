import {
  AUTOMATION_KIND_LABELS,
  type AutomationKind,
  type AutomationStatus,
} from "@convex/shared/automation";
import { LOAN_STATUS_LABELS, type LoanStatus } from "@convex/shared/loans";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/atoms/table";
import { formatTimestamp } from "@/lib/dates";
import { AutomationStatusBadge } from "./automation-status-badge";

export type AutomationEvent = {
  _id: string;
  kind: AutomationKind;
  status: AutomationStatus;
  loanStatus?: LoanStatus;
  toolName?: string;
  attempts: number;
  detail?: string;
  lastError?: string;
  link?: string;
  updatedAt: number;
};

type Props<T extends AutomationEvent> = {
  events: T[];
  /** Per-row action, e.g. a retry button. */
  action: (event: T) => React.ReactNode;
};

/** Outbox and workflow events, newest first, with errors in full. */
export function AutomationEventTable<T extends AutomationEvent>({
  events,
  action,
}: Props<T>) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Updated</TableHead>
          <TableHead>Event</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Attempts</TableHead>
          <TableHead>Details</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {events.map((event) => (
          <TableRow key={event._id}>
            <TableCell className="whitespace-nowrap">
              {formatTimestamp(event.updatedAt)}
            </TableCell>
            <TableCell>
              <p className="font-semibold">
                {AUTOMATION_KIND_LABELS[event.kind]}
                {event.loanStatus &&
                  ` · ${LOAN_STATUS_LABELS[event.loanStatus]}`}
              </p>
              {event.toolName && (
                <p className="text-xs text-muted-foreground">
                  {event.toolName}
                </p>
              )}
            </TableCell>
            <TableCell>
              <AutomationStatusBadge status={event.status} />
            </TableCell>
            <TableCell>{event.attempts}</TableCell>
            <TableCell className="max-w-md text-xs whitespace-normal">
              {event.detail && <p>{event.detail}</p>}
              {event.lastError && (
                <p className="text-destructive">{event.lastError}</p>
              )}
              {event.link && (
                <a
                  href={event.link}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Open execution in n8n
                </a>
              )}
            </TableCell>
            <TableCell className="text-right">{action(event)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
