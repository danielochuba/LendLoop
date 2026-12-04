import { v } from "convex/values";
import { userMutation } from "../lib/functions";
import { assertOwner } from "../lib/guards";
import { cleanToolInput, getActiveTool, toolFields } from "./rules";

/** List a tool. The owner is always the caller, never an argument. */
export const create = userMutation({
  args: toolFields,
  returns: v.id("tools"),
  handler: async (ctx, args) =>
    ctx.db.insert("tools", {
      ...cleanToolInput(args),
      ownerId: ctx.viewer.user._id,
    }),
});

/** Edit one of your own listings. */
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

/**
 * Delete one of your own listings (soft delete keeps loan history).
 * Admin removal of any listing is a separate, audited admin function.
 */
export const remove = userMutation({
  args: { toolId: v.id("tools") },
  returns: v.null(),
  handler: async (ctx, { toolId }) => {
    const tool = await getActiveTool(ctx, toolId);
    assertOwner(ctx.viewer, tool.ownerId);
    await ctx.db.patch("tools", toolId, { deletedAt: Date.now() });
    return null;
  },
});
