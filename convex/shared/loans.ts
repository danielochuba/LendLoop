/**
 * Loan domain: one record covers the whole lifecycle of a borrow request.
 *
 *   pending ──approve──▶ approved ──markReturned──▶ returned
 *      ├──decline──▶ declined
 *      └──cancel───▶ cancelled
 */
export const LOAN_STATUSES = [
  "pending",
  "approved",
  "declined",
  "cancelled",
  "returned",
] as const;
export type LoanStatus = (typeof LOAN_STATUSES)[number];

export const LOAN_STATUS_LABELS: Record<LoanStatus, string> = {
  pending: "Awaiting approval",
  approved: "On loan",
  declined: "Declined",
  cancelled: "Cancelled",
  returned: "Returned",
};

/** Statuses that still tie up a tool (block deletion, count as open). */
export const OPEN_LOAN_STATUSES: readonly LoanStatus[] = [
  "pending",
  "approved",
];

export const LOAN_LIMITS = {
  /** Longest loan, counting both the start and end day. */
  MAX_DAYS: 30,
  /** How far ahead a loan may start. */
  MAX_DAYS_AHEAD: 90,
  MESSAGE_MAX: 280,
} as const;

/** An approved loan past its end date that has not been returned. */
export function isOverdue(
  loan: { status: LoanStatus; endDate: string },
  today: string,
): boolean {
  return loan.status === "approved" && loan.endDate < today;
}
