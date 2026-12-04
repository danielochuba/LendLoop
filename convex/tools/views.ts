import { v } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { vToolCategory, vToolCondition } from "../lib/validators";
import { FALLBACK_DISPLAY_NAME } from "../shared/domain";
import { availabilityFor, vAvailability } from "./availability";

/** A tool as signed-in users see it: owner by display name only. */
export const vToolCard = v.object({
  _id: v.id("tools"),
  name: v.string(),
  category: vToolCategory,
  condition: vToolCondition,
  description: v.string(),
  owner: v.object({ name: v.string(), isTrustedLender: v.boolean() }),
  isMine: v.boolean(),
  availability: vAvailability,
});

export async function toToolCards(
  ctx: QueryCtx,
  tools: Doc<"tools">[],
  viewerId: Id<"users">,
  today: string,
) {
  const owners = new Map<Id<"users">, Doc<"users"> | null>();
  for (const tool of tools) {
    if (!owners.has(tool.ownerId)) {
      owners.set(tool.ownerId, await ctx.db.get("users", tool.ownerId));
    }
  }

  return Promise.all(
    tools.map(async (tool) => {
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
        isMine: tool.ownerId === viewerId,
        availability: await availabilityFor(ctx, tool._id, viewerId, today),
      };
    }),
  );
}
