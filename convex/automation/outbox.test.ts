import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import { withBobRequest } from "../loans/loans.fixtures";
import {
  clearEnv,
  configureOutbound,
  stubN8n,
  WEBHOOK_URL,
} from "./automation.fixtures";

const events = (t: Awaited<ReturnType<typeof withBobRequest>>["t"]) =>
  t.run((ctx) => ctx.db.query("automationEvents").collect());

describe("outbox: loan notifications", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    clearEnv();
  });

  it("is recorded as skipped when automation is not configured", async () => {
    const { t } = await withBobRequest();
    expect(await events(t)).toMatchObject([
      {
        kind: "request_notification",
        status: "skipped",
        loanStatus: "pending",
      },
    ]);
  });

  it("delivers a signed, minimal payload to the right person", async () => {
    configureOutbound();
    const { deliveries, fetchMock } = stubN8n();
    const { t, alice, loanId } = await withBobRequest();
    await alice.mutation(api.loans.mutations.approve, { loanId });
    await t.finishAllScheduledFunctions(vi.runAllTimers);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toBe(WEBHOOK_URL);
    expect(deliveries.every((d) => d.valid)).toBe(true);
    const [requested, approved] = deliveries.map((d) => JSON.parse(d.body));
    expect(requested).toMatchObject({
      event: "loan.requested",
      recipient: { name: "Alice", email: "alice@example.com" },
      counterpartName: "Bob",
      toolName: "Cordless drill",
    });
    expect(approved.recipient.email).toBe("bob@example.com");
    expect(Object.keys(approved).sort()).toEqual([
      "counterpartName",
      "endDate",
      "event",
      "eventId",
      "recipient",
      "startDate",
      "toolName",
    ]);
    expect((await events(t)).map((e) => e.status)).toEqual([
      "delivered",
      "delivered",
    ]);
  });

  it("retries with backoff, then marks the event failed", async () => {
    configureOutbound();
    const { fetchMock } = stubN8n(500);
    const { t } = await withBobRequest();
    await t.finishAllScheduledFunctions(vi.runAllTimers);

    expect(fetchMock).toHaveBeenCalledTimes(5);
    expect(await events(t)).toMatchObject([
      {
        status: "failed",
        attempts: 5,
        lastError: "n8n responded with HTTP 500",
      },
    ]);
  });
});
