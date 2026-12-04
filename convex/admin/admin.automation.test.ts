import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import {
  clearEnv,
  configureOutbound,
  SECRETS,
  setEnv,
  stubN8n,
} from "../automation/automation.fixtures";
import { withBobRequest } from "../loans/loans.fixtures";

const code = (c: string) => ({ data: { code: c } });
const { health } = api.admin.automation;
const { retry } = api.admin.notifications;

describe("admin: automation health", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    clearEnv();
  });

  it("is admin only", async () => {
    const { t, alice } = await withBobRequest();
    const [event] = await t.run((ctx) =>
      ctx.db.query("automationEvents").collect(),
    );
    await expect(alice.query(health, {})).rejects.toMatchObject(
      code("FORBIDDEN"),
    );
    await expect(
      alice.mutation(retry, { eventId: event._id }),
    ).rejects.toMatchObject(code("FORBIDDEN"));
  });

  it("reports configuration and failed deliveries with their error", async () => {
    configureOutbound();
    setEnv({ LENDLOOP_INBOUND_SECRET: SECRETS.inbound });
    stubN8n(500);
    const { t, admin } = await withBobRequest();
    await t.finishAllScheduledFunctions(vi.runAllTimers);

    expect(await admin.query(health, {})).toMatchObject({
      notifyConfigured: true,
      inboundConfigured: true,
      events: [
        {
          kind: "request_notification",
          status: "failed",
          toolName: "Cordless drill",
          attempts: 5,
          lastError: "n8n responded with HTTP 500",
        },
      ],
    });
  });

  it("retries a failed notification once n8n is back, and audits it", async () => {
    configureOutbound();
    stubN8n(500);
    const { t, admin } = await withBobRequest();
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const [{ _id: eventId }] = (await admin.query(health, {})).events;

    const { fetchMock } = stubN8n(202);
    await admin.mutation(retry, { eventId });
    await t.finishAllScheduledFunctions(vi.runAllTimers);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [event] = (await admin.query(health, {})).events;
    expect(event).toMatchObject({ status: "delivered", attempts: 1 });
    expect(event.lastError).toBeUndefined();
    await expect(admin.mutation(retry, { eventId })).rejects.toMatchObject(
      code("CONFLICT"),
    );
    const [entry] = await admin.query(api.admin.auditLog.list, {});
    expect(entry).toMatchObject({ action: "notification_retried" });
  });

  it("refuses to retry while automation is switched off", async () => {
    const { admin } = await withBobRequest();
    const [skipped] = (await admin.query(health, {})).events;
    expect(skipped).toMatchObject({ status: "skipped" });
    await expect(
      admin.mutation(retry, { eventId: skipped._id }),
    ).rejects.toMatchObject(code("INVALID"));
  });
});
