import { internal } from "../_generated/api";
import { httpAction } from "../_generated/server";
import {
  badRequest,
  json,
  readEnum,
  readSignedJson,
  readString,
} from "../lib/signedRequest";
import { isIsoDate } from "../shared/dates";

/**
 * n8n → Convex endpoints (routed in convex/http.ts). Each one verifies
 * the HMAC first, validates the body by hand (it is untrusted JSON), then
 * calls one internal function. Responses carry no more than n8n needs.
 */
const REPORTED = ["sent", "failed"] as const;

function readDate(body: Record<string, unknown>) {
  const date = readString(body, "date", 10);
  return date && isIsoDate(date) ? date : undefined;
}

/** Overdue loans to remind about on `date` (n8n's local calendar date). */
export const overdueLoans = httpAction(async (ctx, request) => {
  const signed = await readSignedJson(request);
  if (!signed.ok) return signed.response;
  const date = readDate(signed.body);
  if (!date) return badRequest("`date` must be YYYY-MM-DD.");

  const loans = await ctx.runQuery(internal.automation.overdue.list, { date });
  return json(200, { date, loans });
});

/** Outcome of one overdue reminder; idempotent per loan and date. */
export const reminderStatus = httpAction(async (ctx, request) => {
  const signed = await readSignedJson(request);
  if (!signed.ok) return signed.response;
  const { body } = signed;
  const loanId = readString(body, "loanId", 64);
  const date = readDate(body);
  const status = readEnum(body, "status", REPORTED);
  if (!loanId || !date || !status) {
    return badRequest("Expected loanId, date (YYYY-MM-DD) and status.");
  }

  const result = await ctx.runMutation(
    internal.automation.writebacks.reminderStatus,
    {
      loanId,
      date,
      status,
      channel: readString(body, "channel", 50),
      error: readString(body, "error"),
    },
  );
  return json(result === "not_found" ? 404 : 200, { result });
});

/** Outcome of one loan notification; idempotent per event. */
export const notificationStatus = httpAction(async (ctx, request) => {
  const signed = await readSignedJson(request);
  if (!signed.ok) return signed.response;
  const { body } = signed;
  const eventId = readString(body, "eventId", 64);
  const status = readEnum(body, "status", REPORTED);
  if (!eventId || !status) return badRequest("Expected eventId and status.");

  const result = await ctx.runMutation(
    internal.automation.writebacks.notificationStatus,
    {
      eventId,
      status,
      channel: readString(body, "channel", 50),
      error: readString(body, "error"),
    },
  );
  return json(result === "not_found" ? 404 : 200, { result });
});
