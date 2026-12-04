import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import { withBobRequest } from "../loans/loans.fixtures";
import { userIdOf } from "../test.setup";
import { TODAY, withAliceTool } from "../tools/tools.fixtures";

const code = (c: string) => ({ data: { code: c } });
const { removeTool, setTrustedLender } = api.admin.mutations;
const REASON = { reason: "Listed a prohibited item" };

describe("admin: access", () => {
  it("rejects non-admins from every admin function", async () => {
    const { t, alice, toolId } = await withAliceTool();
    const userId = await userIdOf(t, "alice");
    // Thunks: each call starts only when awaited, so none rejects unhandled.
    const calls = [
      () => alice.mutation(removeTool, { toolId, ...REASON }),
      () => alice.mutation(setTrustedLender, { userId, trusted: true }),
      () => alice.query(api.admin.queries.listings, {}),
      () => alice.query(api.admin.queries.users, {}),
      () => alice.query(api.admin.auditLog.list, {}),
      () => alice.query(api.admin.loans.list, { today: TODAY }),
    ];
    for (const call of calls) {
      await expect(call()).rejects.toMatchObject(code("FORBIDDEN"));
    }
  });
});

describe("admin: remove any listing", () => {
  it("soft-deletes, declines pending requests and records who and why", async () => {
    const { t, admin, bob, toolId, loanId } = await withBobRequest();
    const result = await admin.mutation(removeTool, { toolId, ...REASON });
    expect(result).toEqual({ declinedRequests: 1 });

    const [tool, loan] = await t.run(async (ctx) => [
      await ctx.db.get("tools", toolId),
      await ctx.db.get("loans", loanId),
    ]);
    expect(tool?.deletedAt).toBeTypeOf("number");
    expect(loan?.status).toBe("declined");
    const visible = await bob.query(api.tools.queries.list, { today: TODAY });
    expect(visible).toEqual([]);

    const [entry] = await admin.query(api.admin.auditLog.list, {});
    expect(entry).toMatchObject({
      action: "tool_removed",
      actorName: "Ada Admin",
      subject: "Cordless drill (listed by Alice)",
      reason: REASON.reason,
    });
  });

  it("requires a reason", async () => {
    const { admin, toolId } = await withAliceTool();
    await expect(
      admin.mutation(removeTool, { toolId, reason: "   " }),
    ).rejects.toMatchObject(code("INVALID"));
  });

  it("keeps approved loans so the owner can still mark them returned", async () => {
    const { alice, admin, toolId, loanId } = await withBobRequest();
    await alice.mutation(api.loans.mutations.approve, { loanId });
    await admin.mutation(removeTool, { toolId, ...REASON });
    await alice.mutation(api.loans.mutations.markReturned, { loanId });
  });
});

describe("admin: trusted lender", () => {
  it("shows the badge to borrowers and audits each change once", async () => {
    const { t, admin, bob } = await withAliceTool();
    const userId = await userIdOf(t, "alice");

    await admin.mutation(setTrustedLender, { userId, trusted: true });
    await admin.mutation(setTrustedLender, { userId, trusted: true });
    const [tool] = await bob.query(api.tools.queries.list, { today: TODAY });
    expect(tool.owner.isTrustedLender).toBe(true);

    await admin.mutation(setTrustedLender, { userId, trusted: false });
    const log = await admin.query(api.admin.auditLog.list, {});
    expect(log.map((e) => e.action)).toEqual([
      "trust_revoked",
      "trust_granted",
    ]);
    expect(log[0].subject).toBe("Alice");
  });
});
