import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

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
});
