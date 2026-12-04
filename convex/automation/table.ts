import { defineTable } from "convex/server";
import { v } from "convex/values";
import {
  vAutomationKind,
  vAutomationStatus,
  vLoanStatus,
} from "../lib/validators";

/**
 * Outbox and activity log in one table. A notification row is inserted in
 * the same transaction as the loan change that caused it (so none is ever
 * lost), then delivered to n8n by a scheduled action. n8n's signed
 * write-backs update the same row. `idempotencyKey` is unique by
 * construction (see IDEMPOTENCY_KEYS), so retries never duplicate.
 */
export const automationEvents = defineTable({
  kind: vAutomationKind,
  status: vAutomationStatus,
  idempotencyKey: v.string(),
  loanId: v.optional(v.id("loans")),
  /** For notifications: the loan status change being announced. */
  loanStatus: v.optional(vLoanStatus),
  attempts: v.number(),
  lastError: v.optional(v.string()),
  /** Channel used ("log", "log+discord") or workflow error summary. */
  detail: v.optional(v.string()),
  /** For workflow errors: link to the failed n8n execution. */
  link: v.optional(v.string()),
  updatedAt: v.number(),
})
  .index("by_idempotencyKey", ["idempotencyKey"])
  .index("by_loanId", ["loanId"]);
