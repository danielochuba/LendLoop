import { v } from "convex/values";
import type { Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { loansForTool } from "../loans/rules";

export const vAvailability = v.object({
  status: v.union(v.literal("available"), v.literal("on_loan")),
  /** Approved, unreturned bookings: dates only, no borrower details. */
  booked: v.array(v.object({ startDate: v.string(), endDate: v.string() })),
  requestedByMe: v.boolean(),
});

/** On loan while an approved loan has started and isn't returned; future bookings don't count. */
export async function availabilityFor(
  ctx: QueryCtx,
  toolId: Id<"tools">,
  viewerId: Id<"users">,
  today: string,
) {
  const approved = await loansForTool(ctx, toolId, "approved");
  const pending = await loansForTool(ctx, toolId, "pending");
  const onLoan = approved.some((loan) => loan.startDate <= today);

  return {
    status: onLoan ? ("on_loan" as const) : ("available" as const),
    booked: approved
      .map(({ startDate, endDate }) => ({ startDate, endDate }))
      .sort((a, b) => a.startDate.localeCompare(b.startDate)),
    requestedByMe: pending.some((loan) => loan.borrowerId === viewerId),
  };
}
