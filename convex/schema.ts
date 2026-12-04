import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { vToolCategory, vToolCondition } from "./lib/validators";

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
});
