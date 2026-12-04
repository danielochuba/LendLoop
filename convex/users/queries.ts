import { v } from "convex/values";
import { query } from "../_generated/server";
import { getViewer } from "../lib/auth";
import { vRole } from "../lib/validators";

/** Public on purpose; returns only the caller's own profile, or null. */
export const me = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      _id: v.id("users"),
      name: v.string(),
      role: vRole,
      isTrustedLender: v.boolean(),
    }),
  ),
  handler: async (ctx) => {
    const viewer = await getViewer(ctx);
    if (!viewer) return null;
    const { user, role } = viewer;
    return {
      _id: user._id,
      name: user.name,
      role,
      isTrustedLender: user.isTrustedLender,
    };
  },
});
