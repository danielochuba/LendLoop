import { v } from "convex/values";
import { internal } from "../_generated/api";
import { env, internalAction } from "../_generated/server";
import { signedHeaders } from "../lib/hmac";
import { DELIVERY } from "../shared/automation";

/**
 * Delivers one queued notification to n8n as a signed POST. Every
 * outcome goes back through `recordAttempt`, which owns the retry policy,
 * so a failure is always either retried or visibly marked failed.
 */
export const notify = internalAction({
  args: { eventId: v.id("automationEvents") },
  returns: v.null(),
  handler: async (ctx, { eventId }) => {
    const payload = await ctx.runQuery(internal.automation.outbox.deliveryJob, {
      eventId,
    });
    if (!payload) return null;

    const url = env.N8N_NOTIFY_WEBHOOK_URL;
    const secret = env.N8N_WEBHOOK_SECRET;
    let error: string | undefined;

    if (!url || !secret) {
      error = "Automation is not configured on this deployment.";
    } else {
      const body = JSON.stringify(payload);
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: await signedHeaders(secret, body, Date.now()),
          body,
          signal: AbortSignal.timeout(DELIVERY.TIMEOUT_MS),
        });
        if (!response.ok) error = `n8n responded with HTTP ${response.status}`;
      } catch (cause) {
        error = cause instanceof Error ? cause.message : "Network error";
      }
    }

    await ctx.runMutation(internal.automation.outbox.recordAttempt, {
      eventId,
      error,
    });
    return null;
  },
});
