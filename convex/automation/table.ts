import { defineTable } from "convex/server";
import { v } from "convex/values";
import {
  vAutomationKind,
  vAutomationStatus,
  vLoanStatus,
} from "../lib/validators";

/** Outbox and activity log; `idempotencyKey` is unique, so retries never duplicate. */
export const automationEvents = defineTable({
  kind: vAutomationKind,
  status: vAutomationStatus,
  idempotencyKey: v.string(),
  loanId: v.optional(v.id("loans")),
  loanStatus: v.optional(vLoanStatus),
  attempts: v.number(),
  lastError: v.optional(v.string()),
  /** Channel used ("log", "log+discord") or workflow error summary. */
  detail: v.optional(v.string()),
  link: v.optional(v.string()),
  updatedAt: v.number(),
})
  .index("by_idempotencyKey", ["idempotencyKey"])
  .index("by_loanId", ["loanId"]);
