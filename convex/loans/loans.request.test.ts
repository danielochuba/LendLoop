import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import { setupTest } from "../test.setup";
import { withAliceTool } from "../tools/tools.fixtures";
import { range, withBobRequest } from "./loans.fixtures";

const code = (c: string) => ({ data: { code: c } });

describe("loans: request", () => {
  it("requires sign-in", async () => {
    const { toolId } = await withAliceTool();
    const t = setupTest();
    await expect(
      t.mutation(api.loans.mutations.request, { toolId, ...range(1, 2) }),
    ).rejects.toMatchObject(code("UNAUTHENTICATED"));
  });

  it("stores a pending request with a trimmed message", async () => {
    const { t, loanId } = await withBobRequest();
    const loan = await t.run((ctx) => ctx.db.get("loans", loanId));
    expect(loan).toMatchObject({
      status: "pending",
      message: "For putting up shelves",
    });
  });

  it("rejects borrowing your own tool", async () => {
    const { alice, toolId } = await withAliceTool();
    await expect(
      alice.mutation(api.loans.mutations.request, { toolId, ...range(1, 2) }),
    ).rejects.toMatchObject(code("INVALID"));
  });

  it("rejects invalid, past, reversed, too long or too distant dates", async () => {
    const { bob, toolId } = await withAliceTool();
    const bad = [
      { startDate: "2026-02-30", endDate: "2026-03-02" },
      range(-3, 2),
      { startDate: range(5, 1).startDate, endDate: range(2, 1).startDate },
      range(1, 31),
      range(120, 2),
    ];
    for (const dates of bad) {
      await expect(
        bob.mutation(api.loans.mutations.request, { toolId, ...dates }),
      ).rejects.toMatchObject(code("INVALID"));
    }
  });

  it("rejects a second pending request for the same tool", async () => {
    const { bob, toolId } = await withBobRequest();
    await expect(
      bob.mutation(api.loans.mutations.request, { toolId, ...range(10, 2) }),
    ).rejects.toMatchObject(code("CONFLICT"));
  });

  it("rejects dates that overlap an approved loan", async () => {
    const { alice, admin, toolId, loanId } = await withBobRequest();
    await alice.mutation(api.loans.mutations.approve, { loanId });
    await expect(
      admin.mutation(api.loans.mutations.request, { toolId, ...range(2, 5) }),
    ).rejects.toMatchObject(code("CONFLICT"));
    await admin.mutation(api.loans.mutations.request, {
      toolId,
      ...range(10, 2),
    });
  });

  it("rejects requests for deleted tools", async () => {
    const { alice, bob, toolId } = await withAliceTool();
    await alice.mutation(api.tools.mutations.remove, { toolId });
    await expect(
      bob.mutation(api.loans.mutations.request, { toolId, ...range(1, 2) }),
    ).rejects.toMatchObject(code("NOT_FOUND"));
  });
});
