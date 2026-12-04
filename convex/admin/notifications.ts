import { v } from "convex/values";
import { internal } from "../_generated/api";
import { isNotifyConfigured } from "../automation/enqueue";
import { fail } from "../lib/errors";
import { adminMutation } from "../lib/functions";
import { recordAudit } from "./audit";

/**
 * Re-queue a notification that failed or was skipped (n8n was down for
 * longer than the retry window, or automation was switched on later).
 * The same event row is reused, so its idempotency key still holds.
 */
export const retry = adminMutation({
  args: { eventId: v.id("automationEvents") },
  returns: v.null(),
  handler: async (ctx, { eventId }) => {
    const event = await ctx.db.get("automationEvents", eventId);
    if (event?.kind !== "request_notification" || !event.loanId) {
      fail("NOT_FOUND", "That notification no longer exists.");
    }
    if (event.status !== "failed" && event.status !== "skipped") {
      fail("CONFLICT", "Only failed or skipped notifications can be retried.");
    }
    if (!isNotifyConfigured()) {
      fail("INVALID", "Automation is not configured on this deployment.");
    }
    const loan = await ctx.db.get("loans", event.loanId);

    await ctx.db.patch("automationEvents", eventId, {
      status: "queued",
      attempts: 0,
      lastError: undefined,
      updatedAt: Date.now(),
    });
    await ctx.scheduler.runAfter(0, internal.automation.deliver.notify, {
      eventId,
    });
    await recordAudit(ctx, {
      actorId: ctx.viewer.user._id,
      action: "notification_retried",
      toolId: loan?.toolId,
      userId: loan?.ownerId,
    });
    return null;
  },
});
