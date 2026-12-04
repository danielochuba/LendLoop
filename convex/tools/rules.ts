import { v, type ObjectType } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { fail } from "../lib/errors";
import { vToolCategory, vToolCondition } from "../lib/validators";
import { TOOL_LIMITS, type ToolCategory } from "../shared/tools";

/** Argument shape shared by create and update. */
export const toolFields = {
  name: v.string(),
  category: vToolCategory,
  condition: vToolCondition,
  description: v.string(),
};
export type ToolInput = ObjectType<typeof toolFields>;

/** Upper bound on any list we return (Convex guideline: bounded reads). */
export const LIST_LIMIT = 200;

/** Trims and checks business rules the type validators cannot express. */
export function cleanToolInput(input: ToolInput): ToolInput {
  const name = input.name.trim();
  const description = input.description.trim();
  if (!name) fail("INVALID", "Give the tool a name.");
  if (name.length > TOOL_LIMITS.NAME_MAX) {
    fail("INVALID", `Names can be up to ${TOOL_LIMITS.NAME_MAX} characters.`);
  }
  if (!description) fail("INVALID", "Add a short description.");
  if (description.length > TOOL_LIMITS.DESCRIPTION_MAX) {
    fail(
      "INVALID",
      `Descriptions can be up to ${TOOL_LIMITS.DESCRIPTION_MAX} characters.`,
    );
  }
  return { ...input, name, description };
}

/** A listed (not deleted) tool, or a NOT_FOUND error. */
export async function getActiveTool(
  ctx: QueryCtx,
  toolId: Id<"tools">,
): Promise<Doc<"tools">> {
  const tool = await ctx.db.get("tools", toolId);
  if (!tool || tool.deletedAt !== undefined) {
    fail("NOT_FOUND", "That tool is no longer listed.");
  }
  return tool;
}

/** Newest active tools, optionally in one category, via the index. */
export function listActiveTools(ctx: QueryCtx, category?: ToolCategory) {
  const index = ctx.db
    .query("tools")
    .withIndex("by_deletedAt_and_category", (q) =>
      category
        ? q.eq("deletedAt", undefined).eq("category", category)
        : q.eq("deletedAt", undefined),
    );
  return index.order("desc").take(LIST_LIMIT);
}
