import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { withBobRequest } from "../loans/loans.fixtures";
import { HTTP_PATHS } from "../shared/automation";
import { clearEnv, SECRETS, setEnv, signedPost } from "./automation.fixtures";

const { N8N } = HTTP_PATHS;

describe("n8n endpoints: write-backs", () => {
  beforeEach(() => setEnv({ LENDLOOP_INBOUND_SECRET: SECRETS.inbound }));
  afterEach(clearEnv);

  it("marks a notification sent once and never downgrades it", async () => {
    const { t } = await withBobRequest();
    const [event] = await t.run((ctx) =>
      ctx.db.query("automationEvents").collect(),
    );
    const sent = { eventId: event._id, status: "sent", channel: "log+discord" };

    const first = await signedPost(t, N8N.NOTIFICATION_STATUS, sent);
    expect(await first.json()).toEqual({ result: "updated" });
    const late = await signedPost(t, N8N.NOTIFICATION_STATUS, {
      ...sent,
      status: "failed",
    });
    expect(await late.json()).toEqual({ result: "duplicate" });

    const stored = await t.run((ctx) =>
      ctx.db.get("automationEvents", event._id),
    );
    expect(stored).toMatchObject({ status: "sent", detail: "log+discord" });
  });

  it("answers 404 for unknown ids", async () => {
    const { t } = await withBobRequest();
    const response = await signedPost(t, N8N.NOTIFICATION_STATUS, {
      eventId: "not-an-id",
      status: "sent",
    });
    expect(response.status).toBe(404);
  });

  it("records each failed n8n execution once", async () => {
    const { t } = await withBobRequest();
    const report = {
      workflow: "Overdue reminders",
      node: "Send reminder",
      message: "Discord returned 429",
      executionId: "1042",
      link: "http://localhost:5678/workflow/1/executions/1042",
    };
    await signedPost(t, N8N.WORKFLOW_ERROR, report);
    const replay = await signedPost(t, N8N.WORKFLOW_ERROR, report);
    expect(await replay.json()).toEqual({ result: "duplicate" });

    const errors = await t.run((ctx) =>
      ctx.db.query("automationEvents").collect(),
    );
    expect(errors.filter((e) => e.kind === "workflow_error")).toMatchObject([
      {
        status: "failed",
        detail: "Overdue reminders › Send reminder",
        lastError: "Discord returned 429",
      },
    ]);
  });
});
