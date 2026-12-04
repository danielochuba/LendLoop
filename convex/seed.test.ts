import { describe, expect, it } from "vitest";
import { internal } from "./_generated/api";
import { setupTest } from "./test.setup";
import { TODAY } from "./tools/tools.fixtures";

describe("seed", () => {
  it("creates demo data with an overdue loan and a pending request, once", async () => {
    const t = setupTest();
    expect(await t.mutation(internal.seed.run, {})).toMatch(/^Seeded/);
    expect(await t.mutation(internal.seed.run, {})).toMatch(/^Already seeded/);

    const { loans, events } = await t.run(async (ctx) => ({
      loans: await ctx.db.query("loans").collect(),
      events: await ctx.db.query("automationEvents").collect(),
    }));
    expect(loans.map((loan) => loan.status).sort()).toEqual([
      "approved",
      "pending",
      "returned",
    ]);
    const approved = loans.find((loan) => loan.status === "approved");
    expect(approved!.endDate < TODAY).toBe(true);
    expect(events).toMatchObject([
      { kind: "request_notification", loanStatus: "pending" },
    ]);
  });
});
