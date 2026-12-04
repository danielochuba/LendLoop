import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import { TODAY } from "../tools/tools.fixtures";
import { range, withBobRequest } from "./loans.fixtures";

const args = { today: TODAY };

describe("loans: participant views", () => {
  it("borrowers see their requests with the owner's name only", async () => {
    const { alice, bob } = await withBobRequest();
    const [mine] = await bob.query(api.loans.queries.myRequests, args);
    expect(mine).toMatchObject({
      status: "pending",
      tool: { name: "Cordless drill" },
      counterpart: { name: "Alice" },
    });
    expect(await alice.query(api.loans.queries.myRequests, args)).toEqual([]);
  });

  it("owners see incoming requests with the borrower's name and message, never emails", async () => {
    const { alice, bob } = await withBobRequest();
    const [incoming] = await alice.query(api.loans.queries.incoming, args);
    expect(incoming).toMatchObject({
      counterpart: { name: "Bob" },
      message: "For putting up shelves",
    });
    expect(JSON.stringify(incoming)).not.toMatch(/@example\.com|clerk\|/);
    expect(await bob.query(api.loans.queries.incoming, args)).toEqual([]);
  });

  it("flags approved loans past their end date as overdue", async () => {
    const { t, alice, bob, loanId } = await withBobRequest();
    await alice.mutation(api.loans.mutations.approve, { loanId });
    await t.run((ctx) => ctx.db.patch("loans", loanId, range(-5, 3)));
    const [loan] = await bob.query(api.loans.queries.myRequests, args);
    expect(loan.isOverdue).toBe(true);
  });

  it("rejects a malformed 'today'", async () => {
    const { bob } = await withBobRequest();
    await expect(
      bob.query(api.loans.queries.myRequests, { today: "tomorrow" }),
    ).rejects.toMatchObject({ data: { code: "INVALID" } });
  });
});

describe("tools: availability", () => {
  it("shows pending requests to the requester and bookings to everyone", async () => {
    const { t, alice, bob, loanId } = await withBobRequest();
    const [beforeApproval] = await bob.query(api.tools.queries.list, args);
    expect(beforeApproval.availability).toMatchObject({
      status: "available",
      requestedByMe: true,
      booked: [],
    });

    await alice.mutation(api.loans.mutations.approve, { loanId });
    await t.run((ctx) => ctx.db.patch("loans", loanId, range(0, 3)));
    const [onLoan] = await alice.query(api.tools.queries.list, args);
    expect(onLoan.availability).toMatchObject({
      status: "on_loan",
      requestedByMe: false,
      booked: [range(0, 3)],
    });
  });
});
