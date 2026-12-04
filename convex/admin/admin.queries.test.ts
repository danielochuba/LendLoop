import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import { range, withBobRequest } from "../loans/loans.fixtures";
import { TODAY, withAliceTool } from "../tools/tools.fixtures";

describe("admin: oversight views", () => {
  it("sees everyone's loans with both parties, filterable by status", async () => {
    const { alice, admin, toolId, loanId } = await withBobRequest();
    await alice.mutation(api.loans.mutations.approve, { loanId });
    await admin.mutation(api.loans.mutations.request, {
      toolId,
      ...range(10, 2),
    });

    const all = await admin.query(api.admin.loans.list, { today: TODAY });
    expect(all).toHaveLength(2);
    const approved = await admin.query(api.admin.loans.list, {
      today: TODAY,
      status: "approved",
    });
    expect(approved).toMatchObject([
      {
        ownerName: "Alice",
        borrowerName: "Bob",
        tool: { name: "Cordless drill" },
      },
    ]);
  });

  it("lists users with emails, which only admins can see", async () => {
    const { admin } = await withAliceTool();
    const users = await admin.query(api.admin.queries.users, {});
    expect(users.map((u) => u.email).sort()).toEqual([
      "admin@example.com",
      "alice@example.com",
      "bob@example.com",
    ]);
    expect(JSON.stringify(users)).not.toContain("clerk|");
  });

  it("lists active listings with the lender's name", async () => {
    const { admin } = await withAliceTool();
    const [tool] = await admin.query(api.admin.queries.listings, {});
    expect(tool).toMatchObject({ name: "Cordless drill", ownerName: "Alice" });
  });
});
