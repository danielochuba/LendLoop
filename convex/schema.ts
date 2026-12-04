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
  /** Role isn't stored (it comes from the signed Clerk claim); email is for notifications only. */
  users: defineTable({
    tokenIdentifier: v.string(),
    name: v.string(),
    email: v.optional(v.string()),
    isTrustedLender: v.boolean(),
  }).index("by_tokenIdentifier", ["tokenIdentifier"]),

  /** Soft delete (`deletedAt`) keeps loan history auditable. */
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

  /** A request and, once approved, the loan; `ownerId` is copied for one-index reads. */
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

  /** Append-only. */
  auditLog: defineTable({
    actorId: v.id("users"),
    action: vAuditAction,
    toolId: v.optional(v.id("tools")),
    userId: v.optional(v.id("users")),
    reason: v.optional(v.string()),
  }),

  automationEvents,
});
