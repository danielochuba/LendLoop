import { v } from "convex/values";
import { userMutation } from "../lib/functions";
import { fail } from "../lib/errors";
import { assertOwner } from "../lib/guards";
import { loansForTool } from "../loans/rules";
import { OPEN_LOAN_STATUSES } from "../shared/loans";
import { cleanToolInput, getActiveTool, toolFields } from "./rules";

/** The owner is always the caller, never an argument. */
export const create = userMutation({
  args: toolFields,
  returns: v.id("tools"),
  handler: async (ctx, args) =>
    ctx.db.insert("tools", {
      ...cleanToolInput(args),
      ownerId: ctx.viewer.user._id,
    }),
});

export const update = userMutation({
  args: { toolId: v.id("tools"), ...toolFields },
  returns: v.null(),
  handler: async (ctx, { toolId, ...input }) => {
    const tool = await getActiveTool(ctx, toolId);
    assertOwner(ctx.viewer, tool.ownerId);
    await ctx.db.patch("tools", toolId, cleanToolInput(input));
    return null;
  },
});

/** Soft delete, blocked while requests or loans are open. */
export const remove = userMutation({
  args: { toolId: v.id("tools") },
  returns: v.null(),
  handler: async (ctx, { toolId }) => {
    const tool = await getActiveTool(ctx, toolId);
    assertOwner(ctx.viewer, tool.ownerId);
    for (const status of OPEN_LOAN_STATUSES) {
      if ((await loansForTool(ctx, toolId, status)).length > 0) {
        fail("CONFLICT", "Resolve this tool's open requests and loans first.");
      }
    }
    await ctx.db.patch("tools", toolId, { deletedAt: Date.now() });
    return null;
  },
});
