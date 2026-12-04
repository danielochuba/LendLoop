import { v } from "convex/values";
import { adminQuery } from "../lib/functions";
import { vAuditAction } from "../lib/validators";
import { AUDIT_LIMITS } from "../shared/audit";
import { createLookup } from "./lookup";

/** Most recent admin actions, newest first. */
export const list = adminQuery({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("auditLog"),
      _creationTime: v.number(),
      action: vAuditAction,
      actorName: v.string(),
      subject: v.string(),
      reason: v.optional(v.string()),
    }),
  ),
  handler: async (ctx) => {
    const lookup = createLookup(ctx);
    const entries = await ctx.db
      .query("auditLog")
      .order("desc")
      .take(AUDIT_LIMITS.RECENT);

    return Promise.all(
      entries.map(async (entry) => {
        const tool = entry.toolId ? await lookup.tool(entry.toolId) : null;
        const userName = entry.userId
          ? await lookup.userName(entry.userId)
          : null;
        return {
          _id: entry._id,
          _creationTime: entry._creationTime,
          action: entry.action,
          actorName: await lookup.userName(entry.actorId),
          subject: tool
            ? `${tool.name} (listed by ${userName})`
            : (userName ?? "Unknown"),
          reason: entry.reason,
        };
      }),
    );
  },
});
