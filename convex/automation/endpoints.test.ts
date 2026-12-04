import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import { range, withBobRequest } from "../loans/loans.fixtures";
import { HTTP_PATHS, SIGNATURE } from "../shared/automation";
import { TODAY } from "../tools/tools.fixtures";
import { clearEnv, SECRETS, setEnv, signedPost } from "./automation.fixtures";

const { N8N } = HTTP_PATHS;

/** Bob borrowed Alice's drill and it was due back 3 days ago. */
async function withOverdueLoan() {
  const setup = await withBobRequest();
  await setup.alice.mutation(api.loans.mutations.approve, {
    loanId: setup.loanId,
  });
  await setup.t.run((ctx) => ctx.db.patch("loans", setup.loanId, range(-5, 3)));
  return setup;
}

describe("n8n endpoints: signature gate", () => {
  beforeEach(() => setEnv({ LENDLOOP_INBOUND_SECRET: SECRETS.inbound }));
  afterEach(clearEnv);

  it("rejects unsigned, wrongly signed and replayed requests with 401", async () => {
    const { t } = await withBobRequest();
    const body = { date: TODAY };
    const unsigned = await t.fetch(N8N.OVERDUE_LOANS, {
      method: "POST",
      body: JSON.stringify(body),
    });
    const wrongSecret = await signedPost(t, N8N.OVERDUE_LOANS, body, {
      secret: "guess",
    });
    const replayed = await signedPost(t, N8N.OVERDUE_LOANS, body, {
      nowMs: Date.now() - (SIGNATURE.TOLERANCE_SECONDS + 60) * 1000,
    });
    for (const response of [unsigned, wrongSecret, replayed]) {
      expect(response.status).toBe(401);
    }
  });

  it("refuses everything while the secret is not configured", async () => {
    clearEnv();
    const { t } = await withBobRequest();
    const response = await signedPost(t, N8N.OVERDUE_LOANS, { date: TODAY });
    expect(response.status).toBe(503);
  });

  it("validates signed bodies", async () => {
    const { t } = await withBobRequest();
    const response = await signedPost(t, N8N.OVERDUE_LOANS, { date: "soon" });
    expect(response.status).toBe(400);
  });
});

describe("n8n endpoints: overdue reminders", () => {
  beforeEach(() => setEnv({ LENDLOOP_INBOUND_SECRET: SECRETS.inbound }));
  afterEach(clearEnv);

  it("lists overdue borrowers, and each reminder is recorded exactly once", async () => {
    const { t, loanId } = await withOverdueLoan();
    const listed = await signedPost(t, N8N.OVERDUE_LOANS, { date: TODAY });
    const { loans } = await listed.json();
    expect(loans).toEqual([
      {
        loanId,
        idempotencyKey: `overdue:${loanId}:${TODAY}`,
        borrower: { name: "Bob", email: "bob@example.com" },
        toolName: "Cordless drill",
        endDate: range(-5, 3).endDate,
        daysOverdue: 3,
      },
    ]);

    const report = { loanId, date: TODAY, status: "sent", channel: "log" };
    const first = await signedPost(t, N8N.REMINDER_STATUS, report);
    const replay = await signedPost(t, N8N.REMINDER_STATUS, report);
    expect(await first.json()).toEqual({ result: "updated" });
    expect(await replay.json()).toEqual({ result: "duplicate" });

    const reminders = await t.run((ctx) =>
      ctx.db.query("automationEvents").collect(),
    );
    expect(reminders.filter((e) => e.kind === "overdue_reminder")).toHaveLength(
      1,
    );
    const again = await signedPost(t, N8N.OVERDUE_LOANS, { date: TODAY });
    expect((await again.json()).loans).toEqual([]);
  });
});
