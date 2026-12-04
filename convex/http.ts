import { httpRouter } from "convex/server";
import {
  notificationStatus,
  overdueLoans,
  reminderStatus,
} from "./automation/endpoints";
import { endpoint as workflowError } from "./automation/workflowErrors";
import { HTTP_PATHS } from "./shared/automation";

/**
 * Public HTTP surface: only the signed n8n endpoints. Every route checks
 * an HMAC signature before reading its body (convex/lib/signedRequest.ts).
 */
const http = httpRouter();
const { N8N } = HTTP_PATHS;

http.route({ path: N8N.OVERDUE_LOANS, method: "POST", handler: overdueLoans });
http.route({
  path: N8N.REMINDER_STATUS,
  method: "POST",
  handler: reminderStatus,
});
http.route({
  path: N8N.NOTIFICATION_STATUS,
  method: "POST",
  handler: notificationStatus,
});
http.route({
  path: N8N.WORKFLOW_ERROR,
  method: "POST",
  handler: workflowError,
});

export default http;
