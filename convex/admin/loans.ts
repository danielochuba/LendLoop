import { v } from "convex/values";
import { adminQuery } from "../lib/functions";
import { vLoanStatus, vToolCategory } from "../lib/validators";
import { isOverdue } from "../shared/loans";
import { assertToday } from "../loans/views";
import { LIST_LIMIT } from "../tools/rules";
import { createLookup } from "./lookup";

/**
 * Every loan and request across the board, optionally by status. Admins
 * can see all loans but cannot act on them (see loans/transitions.ts).
 */
export const list = adminQuery({
  args: { today: v.string(), status: v.optional(vLoanStatus) },
  returns: v.array(
    v.object({
      _id: v.id("loans"),
      _creationTime: v.number(),
      status: vLoanStatus,
      startDate: v.string(),
      endDate: v.string(),
      isOverdue: v.boolean(),
      tool: v.object({ name: v.string(), category: vToolCategory }),
      ownerName: v.string(),
      borrowerName: v.string(),
    }),
  ),
  handler: async (ctx, { today, status }) => {
    assertToday(today);
    const lookup = createLookup(ctx);
    const loans = await (
      status
        ? ctx.db
            .query("loans")
            .withIndex("by_status_and_endDate", (q) => q.eq("status", status))
        : ctx.db.query("loans")
    )
      .order("desc")
      .take(LIST_LIMIT);

    return Promise.all(
      loans.map(async (loan) => {
        const tool = await lookup.tool(loan.toolId);
        return {
          _id: loan._id,
          _creationTime: loan._creationTime,
          status: loan.status,
          startDate: loan.startDate,
          endDate: loan.endDate,
          isOverdue: isOverdue(loan, today),
          tool: {
            name: tool?.name ?? "Removed tool",
            category: tool?.category ?? "other",
          },
          ownerName: await lookup.userName(loan.ownerId),
          borrowerName: await lookup.userName(loan.borrowerId),
        };
      }),
    );
  },
});
