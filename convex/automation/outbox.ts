import { v } from "convex/values";
import { internal } from "../_generated/api";
import { internalMutation, internalQuery } from "../_generated/server";
import { DELIVERY, LOAN_EVENTS } from "../shared/automation";
import { FALLBACK_DISPLAY_NAME } from "../shared/domain";

/**
 * The notification payload: only what n8n needs to write one message.
 * No user ids, no tool description, no message text; the recipient's
 * email is included because email is the notification channel.
 */
export const vNotificationPayload = v.object({
  eventId: v.id("automationEvents"),
  event: v.string(),
  recipient: v.object({
    name: v.string(),
    email: v.union(v.string(), v.null()),
  }),
  counterpartName: v.string(),
  toolName: v.string(),
  startDate: v.string(),
  endDate: v.string(),
});

/** Builds the payload for a queued notification, or null if nothing to send. */
export const deliveryJob = internalQuery({
  args: { eventId: v.id("automationEvents") },
  returns: v.union(vNotificationPayload, v.null()),
  handler: async (ctx, { eventId }) => {
    const event = await ctx.db.get("automationEvents", eventId);
    if (event?.status !== "queued" || !event.loanId || !event.loanStatus) {
      return null;
    }
    const loan = await ctx.db.get("loans", event.loanId);
    if (!loan) return null;
    const [tool, owner, borrower] = await Promise.all([
      ctx.db.get("tools", loan.toolId),
      ctx.db.get("users", loan.ownerId),
      ctx.db.get("users", loan.borrowerId),
    ]);

    const { event: name, notify } = LOAN_EVENTS[event.loanStatus];
    const [recipient, counterpart] =
      notify === "owner" ? [owner, borrower] : [borrower, owner];
    return {
      eventId,
      event: name,
      recipient: {
        name: recipient?.name ?? FALLBACK_DISPLAY_NAME,
        email: recipient?.email ?? null,
      },
      counterpartName: counterpart?.name ?? FALLBACK_DISPLAY_NAME,
      toolName: tool?.name ?? "a tool",
      startDate: loan.startDate,
      endDate: loan.endDate,
    };
  },
});

/**
 * Records one delivery attempt. Failures retry with exponential backoff
 * (30s, 1m, 2m, 4m) and end as "failed", which the admin panel shows.
 */
export const recordAttempt = internalMutation({
  args: { eventId: v.id("automationEvents"), error: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, { eventId, error }) => {
    const event = await ctx.db.get("automationEvents", eventId);
    if (event?.status !== "queued") return null;

    const attempts = event.attempts + 1;
    const now = Date.now();
    if (!error) {
      await ctx.db.patch("automationEvents", eventId, {
        status: "delivered",
        attempts,
        lastError: undefined,
        updatedAt: now,
      });
      return null;
    }

    const exhausted = attempts >= DELIVERY.MAX_ATTEMPTS;
    await ctx.db.patch("automationEvents", eventId, {
      status: exhausted ? "failed" : "queued",
      attempts,
      lastError: error.slice(0, 500),
      updatedAt: now,
    });
    if (!exhausted) {
      const delay = DELIVERY.BASE_DELAY_MS * 2 ** (attempts - 1);
      await ctx.scheduler.runAfter(delay, internal.automation.deliver.notify, {
        eventId,
      });
    }
    return null;
  },
});
