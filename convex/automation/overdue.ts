import { v } from "convex/values";
import { internalQuery } from "../_generated/server";
import { IDEMPOTENCY_KEYS } from "../shared/automation";
import { daysBetween } from "../shared/dates";
import { FALLBACK_DISPLAY_NAME } from "../shared/domain";
import { findEventByKey } from "./enqueue";

/** Most reminders one run handles; the next daily run picks up the rest. */
const BATCH = 100;

/**
 * Approved loans that ended before `date` and have no reminder marked
 * "sent" for that date, so re-running the workflow the same day skips
 * borrowers already reminded. Borrower name and email only: the owner's
 * details are not needed to send a reminder.
 */
export const list = internalQuery({
  args: { date: v.string() },
  returns: v.array(
    v.object({
      loanId: v.id("loans"),
      idempotencyKey: v.string(),
      borrower: v.object({
        name: v.string(),
        email: v.union(v.string(), v.null()),
      }),
      toolName: v.string(),
      endDate: v.string(),
      daysOverdue: v.number(),
    }),
  ),
  handler: async (ctx, { date }) => {
    const overdue = await ctx.db
      .query("loans")
      .withIndex("by_status_and_endDate", (q) =>
        q.eq("status", "approved").lt("endDate", date),
      )
      .take(BATCH);

    const due = [];
    for (const loan of overdue) {
      const idempotencyKey = IDEMPOTENCY_KEYS.reminder(loan._id, date);
      const reminder = await findEventByKey(ctx, idempotencyKey);
      if (reminder?.status === "sent") continue;

      const borrower = await ctx.db.get("users", loan.borrowerId);
      const tool = await ctx.db.get("tools", loan.toolId);
      due.push({
        loanId: loan._id,
        idempotencyKey,
        borrower: {
          name: borrower?.name ?? FALLBACK_DISPLAY_NAME,
          email: borrower?.email ?? null,
        },
        toolName: tool?.name ?? "a tool",
        endDate: loan.endDate,
        daysOverdue: daysBetween(loan.endDate, date),
      });
    }
    return due;
  },
});
