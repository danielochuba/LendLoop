import { v } from "convex/values";
import { userMutation } from "../lib/functions";

/** No arguments: the profile comes from the verified token only. */
export const ensureCurrent = userMutation({
  args: {},
  returns: v.id("users"),
  handler: async (ctx) => ctx.viewer.user._id,
});
