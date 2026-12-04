import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { FALLBACK_DISPLAY_NAME } from "../shared/domain";

/**
 * Memoised document reads for building list views: each referenced user
 * or tool is fetched once per query, however many rows mention it.
 */
export function createLookup(ctx: QueryCtx) {
  const users = new Map<Id<"users">, Promise<Doc<"users"> | null>>();
  const tools = new Map<Id<"tools">, Promise<Doc<"tools"> | null>>();

  const user = (id: Id<"users">) => {
    if (!users.has(id)) users.set(id, ctx.db.get("users", id));
    return users.get(id)!;
  };
  const tool = (id: Id<"tools">) => {
    if (!tools.has(id)) tools.set(id, ctx.db.get("tools", id));
    return tools.get(id)!;
  };
  const loans = new Map<Id<"loans">, Promise<Doc<"loans"> | null>>();
  const loan = (id: Id<"loans">) => {
    if (!loans.has(id)) loans.set(id, ctx.db.get("loans", id));
    return loans.get(id)!;
  };
  const userName = async (id: Id<"users">) =>
    (await user(id))?.name ?? FALLBACK_DISPLAY_NAME;

  return { user, tool, loan, userName };
}
