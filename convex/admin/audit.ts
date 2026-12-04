import type { WithoutSystemFields } from "convex/server";
import type { Doc } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { fail } from "../lib/errors";
import { AUDIT_LIMITS } from "../shared/audit";

/** Insert-only: audit rows are never patched or deleted. */
export async function recordAudit(
  ctx: MutationCtx,
  entry: WithoutSystemFields<Doc<"auditLog">>,
): Promise<void> {
  await ctx.db.insert("auditLog", entry);
}

/** Moderation needs a stated reason, shown in the audit log. */
export function cleanReason(reason: string): string {
  const trimmed = reason.trim();
  if (!trimmed) fail("INVALID", "Give a reason for removing this listing.");
  if (trimmed.length > AUDIT_LIMITS.REASON_MAX) {
    fail(
      "INVALID",
      `Reasons can be up to ${AUDIT_LIMITS.REASON_MAX} characters.`,
    );
  }
  return trimmed;
}
