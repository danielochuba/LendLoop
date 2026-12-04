import { type AutomationStatus, LOAN_EVENTS } from "@convex/shared/automation";
import type { LoanStatus } from "@convex/shared/loans";
import { formatRelative } from "./relative-time";

export type LoanParty = "owner" | "borrower";

export type LoanActivityItem = {
  kind: "request_notification" | "overdue_reminder";
  status: AutomationStatus;
  loanStatus?: LoanStatus;
  updatedAt: number;
};

export type ActivityTone = "pending" | "done" | "problem";

/** What each status-change message was about. */
const SUBJECT: Record<LoanStatus, string> = {
  pending: "the request",
  approved: "the approval",
  declined: "the decline",
  cancelled: "the cancellation",
  returned: "the return",
};

const capitalise = (text: string) => text[0].toUpperCase() + text.slice(1);

/**
 * One activity line from the viewer's side, e.g. "Owner notified of the
 * request · 3 minutes ago" or "Reminder sent to you · yesterday".
 */
export function describeActivity(
  item: LoanActivityItem,
  viewer: LoanParty,
  now: number,
): { text: string; tone: ActivityTone } {
  const recipient: LoanParty =
    item.kind === "overdue_reminder"
      ? "borrower"
      : LOAN_EVENTS[item.loanStatus ?? "pending"].notify;
  const you = recipient === viewer;
  const when = formatRelative(item.updatedAt, now);

  if (item.kind === "overdue_reminder") {
    return item.status === "failed"
      ? { text: `Overdue reminder couldn't be sent · ${when}`, tone: "problem" }
      : {
          text: `Overdue reminder sent to ${you ? "you" : "the borrower"} · ${when}`,
          tone: "done",
        };
  }

  const subject = SUBJECT[item.loanStatus ?? "pending"];
  switch (item.status) {
    case "sent":
      return {
        text: `${you ? "You were" : capitalise(recipient)} notified of ${subject} · ${when}`,
        tone: "done",
      };
    case "failed":
      return {
        text: `Couldn't notify ${you ? "you" : `the ${recipient}`} of ${subject}`,
        tone: "problem",
      };
    default:
      return {
        text: `Notifying ${you ? "you" : `the ${recipient}`} of ${subject}…`,
        tone: "pending",
      };
  }
}
