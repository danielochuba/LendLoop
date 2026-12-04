import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { automationEvents } from "./automation/table";
import {
  vAuditAction,
  vLoanStatus,
  vToolCategory,
  vToolCondition,
} from "./lib/validators";

export default defineSchema({
  /**
   * One profile per Clerk identity, created from the verified token.
   * Role is NOT stored here: Clerk's signed `role` claim is the single source.
   * `email` is kept only for notifications and is never sent to other users.
   */
  users: defineTable({
    tokenIdentifier: v.string(),
    name: v.string(),
    email: v.optional(v.string()),
    isTrustedLender: v.boolean(),
  }).index("by_tokenIdentifier", ["tokenIdentifier"]),

  /**
   * A tool offered for lending. Deletion is soft (`deletedAt`) so loan
   * history stays auditable; every list query reads only active tools.
   */
  tools: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    category: vToolCategory,
    condition: vToolCondition,
    description: v.string(),
    deletedAt: v.optional(v.number()),
  })
    .index("by_deletedAt_and_category", ["deletedAt", "category"])
    .index("by_ownerId_and_deletedAt", ["ownerId", "deletedAt"]),

  /**
   * A borrow request and, once approved, the loan itself. `ownerId` is
   * copied from the tool at request time so "incoming" is one index read.
   * Dates are calendar days (YYYY-MM-DD), inclusive.
   */
  loans: defineTable({
    toolId: v.id("tools"),
    ownerId: v.id("users"),
    borrowerId: v.id("users"),
    startDate: v.string(),
    endDate: v.string(),
    message: v.optional(v.string()),
    status: vLoanStatus,
    decidedAt: v.optional(v.number()),
    returnedAt: v.optional(v.number()),
  })
    .index("by_toolId_and_status", ["toolId", "status"])
    .index("by_borrowerId", ["borrowerId"])
    .index("by_ownerId", ["ownerId"])
    .index("by_status_and_endDate", ["status", "endDate"]),

  /**
   * Append-only record of admin actions. Rows are only ever inserted;
   * recent entries are read newest-first by creation time.
   */
  auditLog: defineTable({
    actorId: v.id("users"),
    action: vAuditAction,
    toolId: v.optional(v.id("tools")),
    /** The affected user: the listing's owner, or the user whose trust changed. */
    userId: v.optional(v.id("users")),
    reason: v.optional(v.string()),
  }),

  automationEvents,
});
