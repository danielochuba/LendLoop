export const AUDIT_ACTIONS = [
  "tool_removed",
  "trust_granted",
  "trust_revoked",
  "notification_retried",
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  tool_removed: "Removed listing",
  trust_granted: "Marked Trusted Lender",
  trust_revoked: "Removed Trusted Lender",
  notification_retried: "Retried notification",
};

export const AUDIT_LIMITS = {
  REASON_MAX: 200,
  RECENT: 100,
} as const;
