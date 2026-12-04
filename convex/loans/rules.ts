import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { fail } from "../lib/errors";
import {
  addDays,
  daysInclusive,
  isIsoDate,
  rangesOverlap,
  toIsoDate,
} from "../shared/dates";
import { LOAN_LIMITS } from "../shared/loans";

type RequestInput = { startDate: string; endDate: string; message?: string };

/**
 * Business rules for a new request. "Today" is the server's UTC date with
 * one day of slack, so a borrower in any timezone can request from their
 * own today without the server trusting a client-supplied clock.
 */
export function cleanRequestInput(input: RequestInput, now: number) {
  const { startDate, endDate } = input;
  if (!isIsoDate(startDate) || !isIsoDate(endDate)) {
    fail("INVALID", "Pick valid start and end dates.");
  }
  const earliest = addDays(toIsoDate(now), -1);
  if (startDate < earliest)
    fail("INVALID", "The loan can't start in the past.");
  if (startDate > addDays(earliest, LOAN_LIMITS.MAX_DAYS_AHEAD)) {
    fail(
      "INVALID",
      `Loans can start up to ${LOAN_LIMITS.MAX_DAYS_AHEAD} days ahead.`,
    );
  }
  if (endDate < startDate)
    fail("INVALID", "The end date must be after the start.");
  if (daysInclusive(startDate, endDate) > LOAN_LIMITS.MAX_DAYS) {
    fail("INVALID", `Loans can last up to ${LOAN_LIMITS.MAX_DAYS} days.`);
  }
  const message = input.message?.trim() || undefined;
  if (message && message.length > LOAN_LIMITS.MESSAGE_MAX) {
    fail(
      "INVALID",
      `Messages can be up to ${LOAN_LIMITS.MESSAGE_MAX} characters.`,
    );
  }
  return { startDate, endDate, message };
}

/** Loans of one tool in one status (bounded: a tool has few at a time). */
export function loansForTool(
  ctx: QueryCtx,
  toolId: Id<"tools">,
  status: Doc<"loans">["status"],
) {
  return ctx.db
    .query("loans")
    .withIndex("by_toolId_and_status", (q) =>
      q.eq("toolId", toolId).eq("status", status),
    )
    .take(100);
}

/** Rejects a date range that clashes with an approved loan of the tool. */
export async function assertNoApprovedOverlap(
  ctx: QueryCtx,
  toolId: Id<"tools">,
  range: { startDate: string; endDate: string },
): Promise<void> {
  const approved = await loansForTool(ctx, toolId, "approved");
  if (approved.some((loan) => rangesOverlap(loan, range))) {
    fail("CONFLICT", "The tool is already booked for some of those dates.");
  }
}

export async function getLoan(ctx: QueryCtx, loanId: Id<"loans">) {
  const loan = await ctx.db.get("loans", loanId);
  if (!loan) fail("NOT_FOUND", "That request no longer exists.");
  return loan;
}
