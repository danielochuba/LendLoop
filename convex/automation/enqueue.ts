import { internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { env, type MutationCtx, type QueryCtx } from "../_generated/server";
import { IDEMPOTENCY_KEYS } from "../shared/automation";
import type { LoanStatus } from "../shared/loans";

export function findEventByKey(ctx: QueryCtx, idempotencyKey: string) {
  return ctx.db
    .query("automationEvents")
    .withIndex("by_idempotencyKey", (q) =>
      q.eq("idempotencyKey", idempotencyKey),
    )
    .unique();
}

export function isNotifyConfigured(): boolean {
  return Boolean(env.N8N_NOTIFY_WEBHOOK_URL && env.N8N_WEBHOOK_SECRET);
}

/**
 * Transactional outbox: called inside the mutation that changed the loan,
 * so the event commits (or rolls back) together with the change. Delivery
 * happens afterwards in a scheduled action that can retry.
 */
export async function enqueueNotification(
  ctx: MutationCtx,
  loanId: Id<"loans">,
  status: LoanStatus,
): Promise<void> {
  const idempotencyKey = IDEMPOTENCY_KEYS.notification(loanId, status);
  if (await findEventByKey(ctx, idempotencyKey)) return;

  const configured = isNotifyConfigured();
  const eventId = await ctx.db.insert("automationEvents", {
    kind: "request_notification",
    status: configured ? "queued" : "skipped",
    idempotencyKey,
    loanId,
    loanStatus: status,
    attempts: 0,
    lastError: configured
      ? undefined
      : "Automation is not configured on this deployment.",
    updatedAt: Date.now(),
  });
  if (configured) {
    await ctx.scheduler.runAfter(0, internal.automation.deliver.notify, {
      eventId,
    });
  }
}
