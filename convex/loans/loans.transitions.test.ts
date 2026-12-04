import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import { range, withBobRequest } from "./loans.fixtures";

const code = (c: string) => ({ data: { code: c } });
const { approve, decline, cancel, markReturned } = api.loans.mutations;

describe("loans: who may act (RBAC)", () => {
  it("only the tool owner can approve or decline; not the borrower, not admins", async () => {
    const { bob, admin, loanId } = await withBobRequest();
    for (const actor of [bob, admin]) {
      for (const action of [approve, decline]) {
        await expect(actor.mutation(action, { loanId })).rejects.toMatchObject(
          code("FORBIDDEN"),
        );
      }
    }
  });

  it("only the borrower can cancel", async () => {
    const { t, alice, bob, loanId } = await withBobRequest();
    await expect(alice.mutation(cancel, { loanId })).rejects.toMatchObject(
      code("FORBIDDEN"),
    );
    await bob.mutation(cancel, { loanId });
    const loan = await t.run((ctx) => ctx.db.get("loans", loanId));
    expect(loan?.status).toBe("cancelled");
  });

  it("only the owner can mark a loan returned", async () => {
    const { t, alice, bob, loanId } = await withBobRequest();
    await alice.mutation(approve, { loanId });
    await expect(bob.mutation(markReturned, { loanId })).rejects.toMatchObject(
      code("FORBIDDEN"),
    );
    await alice.mutation(markReturned, { loanId });
    const loan = await t.run((ctx) => ctx.db.get("loans", loanId));
    expect(loan).toMatchObject({ status: "returned" });
    expect(loan?.returnedAt).toBeTypeOf("number");
  });
});

describe("loans: state machine", () => {
  it("rejects transitions from the wrong status", async () => {
    const { alice, bob, loanId } = await withBobRequest();
    await expect(
      alice.mutation(markReturned, { loanId }),
    ).rejects.toMatchObject(code("CONFLICT"));
    await alice.mutation(decline, { loanId });
    for (const [actor, action] of [
      [alice, approve],
      [bob, cancel],
    ] as const) {
      await expect(actor.mutation(action, { loanId })).rejects.toMatchObject(
        code("CONFLICT"),
      );
    }
  });

  it("will not approve two overlapping requests", async () => {
    const { alice, admin, toolId, loanId } = await withBobRequest();
    const second = await admin.mutation(api.loans.mutations.request, {
      toolId,
      ...range(2, 2),
    });
    await alice.mutation(approve, { loanId });
    await expect(
      alice.mutation(approve, { loanId: second }),
    ).rejects.toMatchObject(code("CONFLICT"));
  });

  it("blocks deleting a tool with open loans until it is returned", async () => {
    const { alice, toolId, loanId } = await withBobRequest();
    const remove = api.tools.mutations.remove;
    await expect(alice.mutation(remove, { toolId })).rejects.toMatchObject(
      code("CONFLICT"),
    );
    await alice.mutation(approve, { loanId });
    await alice.mutation(markReturned, { loanId });
    await alice.mutation(remove, { toolId });
  });
});
