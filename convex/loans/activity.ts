import { v } from "convex/values";
import type { Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { vAutomationStatus, vLoanStatus } from "../lib/validators";

/** Activity lines shown on one loan card. */
export const ACTIVITY_LIMIT = 5;

/**
 * What participants see of a loan's automation: which message went out
 * and when. No error text, channel or attempt counts; those are for the
 * admin health panel. "skipped" (automation off) is noise, so it's left out.
 */
export const vLoanActivity = v.object({
  kind: v.union(
    v.literal("request_notification"),
    v.literal("overdue_reminder"),
  ),
  status: vAutomationStatus,
  loanStatus: v.optional(vLoanStatus),
  updatedAt: v.number(),
});

export async function loanActivity(ctx: QueryCtx, loanId: Id<"loans">) {
  const events = await ctx.db
    .query("automationEvents")
    .withIndex("by_loanId", (q) => q.eq("loanId", loanId))
    .order("desc")
    .take(ACTIVITY_LIMIT * 2);

  return events
    .flatMap((event) =>
      event.kind === "workflow_error" || event.status === "skipped"
        ? []
        : [
            {
              kind: event.kind,
              status: event.status,
              loanStatus: event.loanStatus,
              updatedAt: event.updatedAt,
            },
          ],
    )
    .slice(0, ACTIVITY_LIMIT);
}
