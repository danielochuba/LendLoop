import { v } from "convex/values";
import { enqueueNotification } from "../automation/enqueue";
import { userMutation } from "../lib/functions";
import { fail } from "../lib/errors";
import { getActiveTool } from "../tools/rules";
import {
  assertNoApprovedOverlap,
  cleanRequestInput,
  loansForTool,
} from "./rules";
import { transition } from "./transitions";

/** Ask to borrow someone else's tool for a date range. */
export const request = userMutation({
  args: {
    toolId: v.id("tools"),
    startDate: v.string(),
    endDate: v.string(),
    message: v.optional(v.string()),
  },
  returns: v.id("loans"),
  handler: async (ctx, { toolId, ...input }) => {
    const borrowerId = ctx.viewer.user._id;
    const tool = await getActiveTool(ctx, toolId);
    if (tool.ownerId === borrowerId) {
      fail("INVALID", "You can't borrow your own tool.");
    }
    const range = cleanRequestInput(input, Date.now());

    const pending = await loansForTool(ctx, toolId, "pending");
    if (pending.some((loan) => loan.borrowerId === borrowerId)) {
      fail("CONFLICT", "You already have a pending request for this tool.");
    }
    await assertNoApprovedOverlap(ctx, toolId, range);

    const loanId = await ctx.db.insert("loans", {
      toolId,
      ownerId: tool.ownerId,
      borrowerId,
      ...range,
      status: "pending",
    });
    // Tell the owner (via n8n), in the same transaction as the insert.
    await enqueueNotification(ctx, loanId, "pending");
    return loanId;
  },
});

const loanArgs = { loanId: v.id("loans") };

export const approve = userMutation({
  args: loanArgs,
  returns: v.null(),
  handler: async (ctx, { loanId }) => {
    await transition(ctx, ctx.viewer, loanId, "approve");
    return null;
  },
});

export const decline = userMutation({
  args: loanArgs,
  returns: v.null(),
  handler: async (ctx, { loanId }) => {
    await transition(ctx, ctx.viewer, loanId, "decline");
    return null;
  },
});

export const cancel = userMutation({
  args: loanArgs,
  returns: v.null(),
  handler: async (ctx, { loanId }) => {
    await transition(ctx, ctx.viewer, loanId, "cancel");
    return null;
  },
});

export const markReturned = userMutation({
  args: loanArgs,
  returns: v.null(),
  handler: async (ctx, { loanId }) => {
    await transition(ctx, ctx.viewer, loanId, "markReturned");
    return null;
  },
});
