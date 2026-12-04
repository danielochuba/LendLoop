import { v } from "convex/values";
import { enqueueNotification } from "../automation/enqueue";
import { adminMutation } from "../lib/functions";
import { fail } from "../lib/errors";
import { loansForTool } from "../loans/rules";
import { getActiveTool } from "../tools/rules";
import { cleanReason, recordAudit } from "./audit";

/**
 * Remove any listing (moderation). Soft delete, like the owner's own
 * delete. Pending requests are declined so borrowers aren't left waiting;
 * approved loans stay, so the owner can still mark the tool returned.
 */
export const removeTool = adminMutation({
  args: { toolId: v.id("tools"), reason: v.string() },
  returns: v.object({ declinedRequests: v.number() }),
  handler: async (ctx, { toolId, reason }) => {
    const tool = await getActiveTool(ctx, toolId);
    const statedReason = cleanReason(reason);
    const now = Date.now();

    const pending = await loansForTool(ctx, toolId, "pending");
    for (const loan of pending) {
      await ctx.db.patch("loans", loan._id, {
        status: "declined",
        decidedAt: now,
      });
      await enqueueNotification(ctx, loan._id, "declined");
    }
    await ctx.db.patch("tools", toolId, { deletedAt: now });
    await recordAudit(ctx, {
      actorId: ctx.viewer.user._id,
      action: "tool_removed",
      toolId,
      userId: tool.ownerId,
      reason: statedReason,
    });
    return { declinedRequests: pending.length };
  },
});

/**
 * Grant or revoke the Trusted Lender badge. Setting the current value
 * again changes nothing and writes no audit row (idempotent).
 */
export const setTrustedLender = adminMutation({
  args: { userId: v.id("users"), trusted: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { userId, trusted }) => {
    const user = await ctx.db.get("users", userId);
    if (!user) fail("NOT_FOUND", "That user no longer exists.");
    if (user.isTrustedLender === trusted) return null;

    await ctx.db.patch("users", userId, { isTrustedLender: trusted });
    await recordAudit(ctx, {
      actorId: ctx.viewer.user._id,
      action: trusted ? "trust_granted" : "trust_revoked",
      userId,
    });
    return null;
  },
});
