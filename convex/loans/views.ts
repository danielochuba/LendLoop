import { v } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { fail } from "../lib/errors";
import { vLoanStatus, vToolCategory } from "../lib/validators";
import { isIsoDate } from "../shared/dates";
import { FALLBACK_DISPLAY_NAME } from "../shared/domain";
import { isOverdue } from "../shared/loans";
import { loanActivity, vLoanActivity } from "./activity";

/**
 * What a participant sees about a loan. Data minimisation: the other party
 * appears by display name and trust badge only, never email or ids.
 */
export const vLoanView = v.object({
  _id: v.id("loans"),
  status: vLoanStatus,
  startDate: v.string(),
  endDate: v.string(),
  message: v.optional(v.string()),
  isOverdue: v.boolean(),
  tool: v.object({ name: v.string(), category: vToolCategory }),
  counterpart: v.object({ name: v.string(), isTrustedLender: v.boolean() }),
  /** Automation activity, newest first (bonus: "Owner notified 3 min ago"). */
  activity: v.array(vLoanActivity),
});

/** Queries must not read the clock, so the client passes its local date. */
export function assertToday(today: string): void {
  if (!isIsoDate(today)) fail("INVALID", "Invalid date.");
}

export async function toLoanViews(
  ctx: QueryCtx,
  loans: Doc<"loans">[],
  today: string,
  counterpart: "ownerId" | "borrowerId",
) {
  const users = new Map<Id<"users">, Doc<"users"> | null>();
  const tools = new Map<Id<"tools">, Doc<"tools"> | null>();
  for (const loan of loans) {
    const userId = loan[counterpart];
    if (!users.has(userId))
      users.set(userId, await ctx.db.get("users", userId));
    if (!tools.has(loan.toolId))
      tools.set(loan.toolId, await ctx.db.get("tools", loan.toolId));
  }

  return Promise.all(
    loans.map(async (loan) => {
      const user = users.get(loan[counterpart]);
      const tool = tools.get(loan.toolId);
      return {
        _id: loan._id,
        status: loan.status,
        startDate: loan.startDate,
        endDate: loan.endDate,
        message: loan.message,
        isOverdue: isOverdue(loan, today),
        tool: {
          name: tool?.name ?? "Removed tool",
          category: tool?.category ?? "other",
        },
        counterpart: {
          name: user?.name ?? FALLBACK_DISPLAY_NAME,
          isTrustedLender: user?.isTrustedLender ?? false,
        },
        activity: await loanActivity(ctx, loan._id),
      };
    }),
  );
}
