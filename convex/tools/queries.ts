import { v } from "convex/values";
import { query } from "../_generated/server";
import { userQuery } from "../lib/functions";
import { vToolCategory, vToolCondition } from "../lib/validators";
import { FALLBACK_DISPLAY_NAME } from "../shared/domain";
import { LIST_LIMIT, listActiveTools } from "./rules";

const vToolCard = v.object({
  _id: v.id("tools"),
  name: v.string(),
  category: vToolCategory,
  condition: vToolCondition,
  description: v.string(),
  owner: v.object({ name: v.string(), isTrustedLender: v.boolean() }),
  isMine: v.boolean(),
});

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

/** Signed-in catalogue: adds the owner's display name and trust badge. */
export const list = userQuery({
  args: { category: v.optional(vToolCategory) },
  returns: v.array(vToolCard),
  handler: async (ctx, { category }) => {
    const tools = await listActiveTools(ctx, category);
    const ownerIds = [...new Set(tools.map((tool) => tool.ownerId))];
    const owners = new Map(
      await Promise.all(
        ownerIds.map(
          async (id) => [id, await ctx.db.get("users", id)] as const,
        ),
      ),
    );
    return tools.map((tool) => {
      const owner = owners.get(tool.ownerId);
      return {
        _id: tool._id,
        name: tool.name,
        category: tool.category,
        condition: tool.condition,
        description: tool.description,
        owner: {
          name: owner?.name ?? FALLBACK_DISPLAY_NAME,
          isTrustedLender: owner?.isTrustedLender ?? false,
        },
        isMine: tool.ownerId === ctx.viewer.user._id,
      };
    });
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
