import { v } from "convex/values";
import { env } from "../_generated/server";
import { isNotifyConfigured } from "../automation/enqueue";
import { adminQuery } from "../lib/functions";
import {
  vAutomationKind,
  vAutomationStatus,
  vLoanStatus,
} from "../lib/validators";
import { AUTOMATION_LIMITS } from "../shared/automation";
import { createLookup } from "./lookup";

/**
 * Automation health for admins: is each direction configured, and what
 * happened to the latest events, including error text and n8n links.
 */
export const health = adminQuery({
  args: {},
  returns: v.object({
    notifyConfigured: v.boolean(),
    inboundConfigured: v.boolean(),
    events: v.array(
      v.object({
        _id: v.id("automationEvents"),
        kind: vAutomationKind,
        status: vAutomationStatus,
        loanStatus: v.optional(vLoanStatus),
        toolName: v.optional(v.string()),
        attempts: v.number(),
        detail: v.optional(v.string()),
        lastError: v.optional(v.string()),
        link: v.optional(v.string()),
        updatedAt: v.number(),
      }),
    ),
  }),
  handler: async (ctx) => {
    const lookup = createLookup(ctx);
    const events = await ctx.db
      .query("automationEvents")
      .order("desc")
      .take(AUTOMATION_LIMITS.HEALTH_RECENT);

    return {
      notifyConfigured: isNotifyConfigured(),
      inboundConfigured: Boolean(env.LENDLOOP_INBOUND_SECRET),
      events: await Promise.all(
        events.map(async (event) => {
          const loan = event.loanId && (await lookup.loan(event.loanId));
          const tool = loan ? await lookup.tool(loan.toolId) : null;
          return {
            _id: event._id,
            kind: event.kind,
            status: event.status,
            loanStatus: event.loanStatus,
            toolName: tool?.name,
            attempts: event.attempts,
            detail: event.detail,
            lastError: event.lastError,
            link: event.link,
            updatedAt: event.updatedAt,
          };
        }),
      ),
    };
  },
});
