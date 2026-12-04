import { v } from "convex/values";
import { userMutation } from "../lib/functions";

/**
 * Called by the app after sign-in. The userMutation wrapper creates or
 * refreshes the profile from the verified token; there are no arguments,
 * so a client cannot supply its own name, email, role or trust status.
 */
export const ensureCurrent = userMutation({
  args: {},
  returns: v.id("users"),
  handler: async (ctx) => ctx.viewer.user._id,
});
