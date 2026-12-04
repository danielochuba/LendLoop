import { v } from "convex/values";
import { query } from "../_generated/server";
import { getViewer } from "../lib/auth";
import { vRole } from "../lib/validators";

/**
 * The caller's own profile, or null when signed out or not yet registered.
 * Public on purpose (the UI calls it before sign-in), and it only ever
 * returns the caller's own data, minus internal fields like tokenIdentifier.
 */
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
