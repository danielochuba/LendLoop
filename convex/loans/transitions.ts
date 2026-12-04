import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { enqueueNotification } from "../automation/enqueue";
import type { Viewer } from "../lib/auth";
import { fail } from "../lib/errors";
import { LOAN_STATUS_LABELS, type LoanStatus } from "../shared/loans";
import { assertNoApprovedOverlap, getLoan } from "./rules";

export type LoanAction = "approve" | "decline" | "cancel" | "markReturned";

/**
 * The loan state machine in one table: who may act, from which status,
 * and to which status. Every status change goes through `transition`.
 */
const TRANSITIONS: Record<
  LoanAction,
  { actor: "owner" | "borrower"; from: LoanStatus; to: LoanStatus }
> = {
  approve: { actor: "owner", from: "pending", to: "approved" },
  decline: { actor: "owner", from: "pending", to: "declined" },
  cancel: { actor: "borrower", from: "pending", to: "cancelled" },
  markReturned: { actor: "owner", from: "approved", to: "returned" },
};

function assertActor(
  viewer: Viewer,
  loan: Doc<"loans">,
  actor: "owner" | "borrower",
) {
  const actorId = actor === "owner" ? loan.ownerId : loan.borrowerId;
  // No admin override: admins can view all loans but not act for others.
  if (viewer.user._id !== actorId) {
    fail(
      "FORBIDDEN",
      actor === "owner"
        ? "Only the tool's owner can do that."
        : "Only the borrower can do that.",
    );
  }
}

export async function transition(
  ctx: MutationCtx,
  viewer: Viewer,
  loanId: Id<"loans">,
  action: LoanAction,
): Promise<Doc<"loans">> {
  const rule = TRANSITIONS[action];
  const loan = await getLoan(ctx, loanId);
  assertActor(viewer, loan, rule.actor);

  if (loan.status !== rule.from) {
    fail(
      "CONFLICT",
      `This request is already ${LOAN_STATUS_LABELS[loan.status].toLowerCase()}.`,
    );
  }

  if (action === "approve") {
    const tool = await ctx.db.get("tools", loan.toolId);
    if (!tool || tool.deletedAt !== undefined) {
      fail("CONFLICT", "That tool is no longer listed.");
    }
    await assertNoApprovedOverlap(ctx, loan.toolId, loan);
  }

  const now = Date.now();
  const patch: Partial<Doc<"loans">> = { status: rule.to };
  if (rule.from === "pending") patch.decidedAt = now;
  if (action === "markReturned") patch.returnedAt = now;

  await ctx.db.patch("loans", loan._id, patch);
  await enqueueNotification(ctx, loan._id, rule.to);
  return { ...loan, ...patch };
}
