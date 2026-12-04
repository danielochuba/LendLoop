import { v } from "convex/values";
import { userQuery } from "../lib/functions";
import { LIST_LIMIT } from "../tools/rules";
import { assertToday, toLoanViews, vLoanView } from "./views";

/** Requests the caller made as a borrower, newest first. */
export const myRequests = userQuery({
  args: { today: v.string() },
  returns: v.array(vLoanView),
  handler: async (ctx, { today }) => {
    assertToday(today);
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_borrowerId", (q) =>
        q.eq("borrowerId", ctx.viewer.user._id),
      )
      .order("desc")
      .take(LIST_LIMIT);
    return toLoanViews(ctx, loans, today, "ownerId");
  },
});

/** Requests for the caller's tools, newest first. */
export const incoming = userQuery({
  args: { today: v.string() },
  returns: v.array(vLoanView),
  handler: async (ctx, { today }) => {
    assertToday(today);
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", ctx.viewer.user._id))
      .order("desc")
      .take(LIST_LIMIT);
    return toLoanViews(ctx, loans, today, "borrowerId");
  },
});
