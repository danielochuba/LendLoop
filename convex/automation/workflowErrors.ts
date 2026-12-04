import { v } from "convex/values";
import { internal } from "../_generated/api";
import { httpAction, internalMutation } from "../_generated/server";
import {
  badRequest,
  json,
  readSignedJson,
  readString,
} from "../lib/signedRequest";
import { IDEMPOTENCY_KEYS } from "../shared/automation";
import { findEventByKey } from "./enqueue";

/** n8n → Convex: a failed execution, reported by the error workflow. */
export const endpoint = httpAction(async (ctx, request) => {
  const signed = await readSignedJson(request);
  if (!signed.ok) return signed.response;
  const { body } = signed;
  const workflow = readString(body, "workflow", 100);
  const message = readString(body, "message");
  if (!workflow || !message) {
    return badRequest("Expected workflow and message.");
  }

  const result = await ctx.runMutation(
    internal.automation.workflowErrors.record,
    {
      workflow,
      message,
      node: readString(body, "node", 100),
      executionId: readString(body, "executionId", 64),
      link: readString(body, "link", 300),
    },
  );
  return json(200, { result });
});

/**
 * Recorded by n8n's error workflow so failures surface in the app, not
 * only inside n8n. Keyed by execution id: a retried report is a no-op.
 */
export const record = internalMutation({
  args: {
    workflow: v.string(),
    message: v.string(),
    node: v.optional(v.string()),
    executionId: v.optional(v.string()),
    link: v.optional(v.string()),
  },
  returns: v.union(v.literal("updated"), v.literal("duplicate")),
  handler: async (ctx, { workflow, message, node, executionId, link }) => {
    const now = Date.now();
    const idempotencyKey = IDEMPOTENCY_KEYS.workflowError(
      executionId ?? `unknown-${now}`,
    );
    if (await findEventByKey(ctx, idempotencyKey)) return "duplicate";

    await ctx.db.insert("automationEvents", {
      kind: "workflow_error",
      status: "failed",
      idempotencyKey,
      attempts: 1,
      detail: node ? `${workflow} › ${node}` : workflow,
      lastError: message,
      link: link?.startsWith("http") ? link : undefined,
      updatedAt: now,
    });
    return "updated";
  },
});
