import { v } from "convex/values";
import { adminQuery } from "../lib/functions";
import { vToolCategory } from "../lib/validators";
import { LIST_LIMIT, listActiveTools } from "../tools/rules";
import { createLookup } from "./lookup";

/** Every active listing, for moderation. */
export const listings = adminQuery({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("tools"),
      _creationTime: v.number(),
      name: v.string(),
      category: vToolCategory,
      description: v.string(),
      ownerName: v.string(),
    }),
  ),
  handler: async (ctx) => {
    const lookup = createLookup(ctx);
    const tools = await listActiveTools(ctx);
    return Promise.all(
      tools.map(async (tool) => ({
        _id: tool._id,
        _creationTime: tool._creationTime,
        name: tool.name,
        category: tool.category,
        description: tool.description,
        ownerName: await lookup.userName(tool.ownerId),
      })),
    );
  },
});

/**
 * Members, for granting Trusted Lender. Admins see emails so they can tell
 * accounts apart; no other view ever exposes them.
 */
export const users = adminQuery({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("users"),
      _creationTime: v.number(),
      name: v.string(),
      email: v.optional(v.string()),
      isTrustedLender: v.boolean(),
    }),
  ),
  handler: async (ctx) => {
    const rows = await ctx.db.query("users").order("desc").take(LIST_LIMIT);
    return rows.map((user) => ({
      _id: user._id,
      _creationTime: user._creationTime,
      name: user.name,
      email: user.email,
      isTrustedLender: user.isTrustedLender,
    }));
  },
});
