import { v } from "convex/values";
import { internalMutation } from "../_generated/server";
import { IDEMPOTENCY_KEYS } from "../shared/automation";
import { findEventByKey } from "./enqueue";

/**
 * Write-backs from n8n. Each is idempotent: replaying the same request
 * (n8n retries, a re-run workflow) never creates a duplicate row and never
 * downgrades "sent". Convex mutations are serializable, so two concurrent
 * replays cannot both insert.
 */
const vReported = v.union(v.literal("sent"), v.literal("failed"));
const vResult = v.union(
  v.literal("updated"),
  v.literal("duplicate"),
  v.literal("not_found"),
);

export const notificationStatus = internalMutation({
  args: {
    eventId: v.string(),
    status: vReported,
    channel: v.optional(v.string()),
    error: v.optional(v.string()),
  },
  returns: vResult,
  handler: async (ctx, { eventId, status, channel, error }) => {
    const id = ctx.db.normalizeId("automationEvents", eventId);
    const event = id && (await ctx.db.get("automationEvents", id));
    if (!event || event.kind !== "request_notification") return "not_found";
    if (event.status === "sent") return "duplicate";

    await ctx.db.patch("automationEvents", event._id, {
      status,
      detail: channel,
      lastError: status === "failed" ? error : undefined,
      updatedAt: Date.now(),
    });
    return "updated";
  },
});

export const reminderStatus = internalMutation({
  args: {
    loanId: v.string(),
    date: v.string(),
    status: vReported,
    channel: v.optional(v.string()),
    error: v.optional(v.string()),
  },
  returns: vResult,
  handler: async (ctx, { loanId, date, status, channel, error }) => {
    const id = ctx.db.normalizeId("loans", loanId);
    if (!id || !(await ctx.db.get("loans", id))) return "not_found";

    const idempotencyKey = IDEMPOTENCY_KEYS.reminder(id, date);
    const existing = await findEventByKey(ctx, idempotencyKey);
    if (existing?.status === "sent") return "duplicate";

    const fields = {
      status,
      detail: channel,
      lastError: status === "failed" ? error : undefined,
      updatedAt: Date.now(),
    };
    if (existing) {
      await ctx.db.patch("automationEvents", existing._id, {
        ...fields,
        attempts: existing.attempts + 1,
      });
    } else {
      await ctx.db.insert("automationEvents", {
        ...fields,
        kind: "overdue_reminder",
        idempotencyKey,
        loanId: id,
        attempts: 1,
      });
    }
    return "updated";
  },
});
