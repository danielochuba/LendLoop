import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "../_generated/api";
import {
  clearEnv,
  configureOutbound,
  stubN8n,
} from "../automation/automation.fixtures";
import { TODAY } from "../tools/tools.fixtures";
import { withBobRequest } from "./loans.fixtures";

describe("loans: automation activity", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    clearEnv();
  });

  it("shows both parties what was sent, newest first", async () => {
    configureOutbound();
    stubN8n();
    const { t, alice, bob, loanId } = await withBobRequest();
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const [event] = await t.run((ctx) =>
      ctx.db.query("automationEvents").collect(),
    );
    await t.mutation(internal.automation.writebacks.notificationStatus, {
      eventId: event._id,
      status: "sent",
      channel: "log",
    });
    await alice.mutation(api.loans.mutations.approve, { loanId });

    const [incoming] = await alice.query(api.loans.queries.incoming, {
      today: TODAY,
    });
    expect(incoming.activity).toMatchObject([
      {
        kind: "request_notification",
        status: "queued",
        loanStatus: "approved",
      },
      { kind: "request_notification", status: "sent", loanStatus: "pending" },
    ]);
    const [request] = await bob.query(api.loans.queries.myRequests, {
      today: TODAY,
    });
    expect(request.activity).toEqual(incoming.activity);
  });

  it("hides delivery internals and skipped events from participants", async () => {
    configureOutbound();
    stubN8n(500);
    const { t, bob } = await withBobRequest();
    await t.finishAllScheduledFunctions(vi.runAllTimers);

    const [failed] = await bob.query(api.loans.queries.myRequests, {
      today: TODAY,
    });
    expect(failed.activity).toHaveLength(1);
    expect(Object.keys(failed.activity[0]).sort()).toEqual([
      "kind",
      "loanStatus",
      "status",
      "updatedAt",
    ]);

    clearEnv();
    const { bob: other } = await withBobRequest();
    const [skipped] = await other.query(api.loans.queries.myRequests, {
      today: TODAY,
    });
    expect(skipped.activity).toEqual([]);
  });
});
