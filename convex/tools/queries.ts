import { v } from "convex/values";
import { query } from "../_generated/server";
import { userQuery } from "../lib/functions";
import { vToolCategory, vToolCondition } from "../lib/validators";
import { assertToday } from "../loans/views";
import { LIST_LIMIT, listActiveTools } from "./rules";
import { toToolCards, vToolCard } from "./views";

/**
 * Public catalogue for the landing page. Data minimisation: name and
 * category only, never owner details or descriptions.
 */
export const listPublic = query({
  args: { category: v.optional(vToolCategory) },
  returns: v.array(
    v.object({ _id: v.id("tools"), name: v.string(), category: vToolCategory }),
  ),
  handler: async (ctx, { category }) => {
    const tools = await listActiveTools(ctx, category);
    return tools.map(({ _id, name, category }) => ({ _id, name, category }));
  },
});

/**
 * Signed-in catalogue: adds the owner's display name, trust badge and live
 * availability. `today` comes from the client (queries can't read the clock).
 */
export const list = userQuery({
  args: { category: v.optional(vToolCategory), today: v.string() },
  returns: v.array(vToolCard),
  handler: async (ctx, { category, today }) => {
    assertToday(today);
    const tools = await listActiveTools(ctx, category);
    return toToolCards(ctx, tools, ctx.viewer.user._id, today);
  },
});

/** The caller's own active listings. */
export const mine = userQuery({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("tools"),
      name: v.string(),
      category: vToolCategory,
      condition: vToolCondition,
      description: v.string(),
    }),
  ),
  handler: async (ctx) => {
    const tools = await ctx.db
      .query("tools")
      .withIndex("by_ownerId_and_deletedAt", (q) =>
        q.eq("ownerId", ctx.viewer.user._id).eq("deletedAt", undefined),
      )
      .order("desc")
      .take(LIST_LIMIT);
    return tools.map(({ _id, name, category, condition, description }) => ({
      _id,
      name,
      category,
      condition,
      description,
    }));
  },
});
