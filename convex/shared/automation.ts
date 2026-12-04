import type { LoanStatus } from "./loans";

/**
 * Contract between Convex and n8n. The n8n workflows and the README use
 * these exact paths, headers and limits.
 */
export const HTTP_PATHS = {
  N8N: {
    OVERDUE_LOANS: "/n8n/overdue-loans",
    REMINDER_STATUS: "/n8n/reminder-status",
    NOTIFICATION_STATUS: "/n8n/notification-status",
    WORKFLOW_ERROR: "/n8n/workflow-error",
  },
} as const;

/**
 * Both directions sign `${timestamp}.${rawBody}` with HMAC-SHA256.
 * Timestamp is Unix seconds; signature is "sha256=<hex>".
 */
export const SIGNATURE = {
  TIMESTAMP_HEADER: "X-LendLoop-Timestamp",
  SIGNATURE_HEADER: "X-LendLoop-Signature",
  PREFIX: "sha256=",
  /** Reject requests signed more than this far from now (replay window). */
  TOLERANCE_SECONDS: 300,
  MAX_BODY_BYTES: 64 * 1024,
} as const;

export const AUTOMATION_KINDS = [
  "request_notification",
  "overdue_reminder",
  "workflow_error",
] as const;
export type AutomationKind = (typeof AUTOMATION_KINDS)[number];

export const AUTOMATION_KIND_LABELS: Record<AutomationKind, string> = {
  request_notification: "Notification",
  overdue_reminder: "Overdue reminder",
  workflow_error: "Workflow error",
};

/**
 * queued    → waiting to be delivered to n8n
 * delivered → n8n accepted it (2xx)
 * sent      → n8n confirmed the message went out (signed write-back)
 * failed    → delivery retries ran out, or n8n reported a failure
 * skipped   → automation not configured on this deployment
 */
export const AUTOMATION_STATUSES = [
  "queued",
  "delivered",
  "sent",
  "failed",
  "skipped",
] as const;
export type AutomationStatus = (typeof AUTOMATION_STATUSES)[number];

export const AUTOMATION_STATUS_LABELS: Record<AutomationStatus, string> = {
  queued: "Queued",
  delivered: "Delivered",
  sent: "Sent",
  failed: "Failed",
  skipped: "Skipped",
};

/** Outbox retry policy: exponential backoff, then give up visibly. */
export const DELIVERY = {
  MAX_ATTEMPTS: 5,
  BASE_DELAY_MS: 30_000,
  TIMEOUT_MS: 10_000,
} as const;

export const AUTOMATION_LIMITS = {
  /** Latest events shown in the admin health panel. */
  HEALTH_RECENT: 100,
} as const;

/** Event name sent to n8n and who should hear about each status change. */
export const LOAN_EVENTS: Record<
  LoanStatus,
  { event: string; notify: "owner" | "borrower" }
> = {
  pending: { event: "loan.requested", notify: "owner" },
  approved: { event: "loan.approved", notify: "borrower" },
  declined: { event: "loan.declined", notify: "borrower" },
  cancelled: { event: "loan.cancelled", notify: "owner" },
  returned: { event: "loan.returned", notify: "borrower" },
};

/** Idempotency keys: one notification per status change, one reminder per day. */
export const IDEMPOTENCY_KEYS = {
  notification: (loanId: string, status: LoanStatus) =>
    `notify:${loanId}:${status}`,
  reminder: (loanId: string, date: string) => `overdue:${loanId}:${date}`,
  workflowError: (executionId: string) => `workflow_error:${executionId}`,
};
