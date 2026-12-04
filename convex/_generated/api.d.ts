/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin_audit from "../admin/audit.js";
import type * as admin_auditLog from "../admin/auditLog.js";
import type * as admin_automation from "../admin/automation.js";
import type * as admin_loans from "../admin/loans.js";
import type * as admin_lookup from "../admin/lookup.js";
import type * as admin_mutations from "../admin/mutations.js";
import type * as admin_notifications from "../admin/notifications.js";
import type * as admin_queries from "../admin/queries.js";
import type * as automation_deliver from "../automation/deliver.js";
import type * as automation_endpoints from "../automation/endpoints.js";
import type * as automation_enqueue from "../automation/enqueue.js";
import type * as automation_outbox from "../automation/outbox.js";
import type * as automation_overdue from "../automation/overdue.js";
import type * as automation_table from "../automation/table.js";
import type * as automation_workflowErrors from "../automation/workflowErrors.js";
import type * as automation_writebacks from "../automation/writebacks.js";
import type * as http from "../http.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_errors from "../lib/errors.js";
import type * as lib_functions from "../lib/functions.js";
import type * as lib_guards from "../lib/guards.js";
import type * as lib_hmac from "../lib/hmac.js";
import type * as lib_signedRequest from "../lib/signedRequest.js";
import type * as lib_validators from "../lib/validators.js";
import type * as loans_activity from "../loans/activity.js";
import type * as loans_mutations from "../loans/mutations.js";
import type * as loans_queries from "../loans/queries.js";
import type * as loans_rules from "../loans/rules.js";
import type * as loans_transitions from "../loans/transitions.js";
import type * as loans_views from "../loans/views.js";
import type * as seed from "../seed.js";
import type * as shared_audit from "../shared/audit.js";
import type * as shared_automation from "../shared/automation.js";
import type * as shared_dates from "../shared/dates.js";
import type * as shared_domain from "../shared/domain.js";
import type * as shared_errors from "../shared/errors.js";
import type * as shared_loans from "../shared/loans.js";
import type * as shared_tools from "../shared/tools.js";
import type * as tools_availability from "../tools/availability.js";
import type * as tools_mutations from "../tools/mutations.js";
import type * as tools_queries from "../tools/queries.js";
import type * as tools_rules from "../tools/rules.js";
import type * as tools_views from "../tools/views.js";
import type * as users_mutations from "../users/mutations.js";
import type * as users_queries from "../users/queries.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "admin/audit": typeof admin_audit;
  "admin/auditLog": typeof admin_auditLog;
  "admin/automation": typeof admin_automation;
  "admin/loans": typeof admin_loans;
  "admin/lookup": typeof admin_lookup;
  "admin/mutations": typeof admin_mutations;
  "admin/notifications": typeof admin_notifications;
  "admin/queries": typeof admin_queries;
  "automation/deliver": typeof automation_deliver;
  "automation/endpoints": typeof automation_endpoints;
  "automation/enqueue": typeof automation_enqueue;
  "automation/outbox": typeof automation_outbox;
  "automation/overdue": typeof automation_overdue;
  "automation/table": typeof automation_table;
  "automation/workflowErrors": typeof automation_workflowErrors;
  "automation/writebacks": typeof automation_writebacks;
  http: typeof http;
  "lib/auth": typeof lib_auth;
  "lib/errors": typeof lib_errors;
  "lib/functions": typeof lib_functions;
  "lib/guards": typeof lib_guards;
  "lib/hmac": typeof lib_hmac;
  "lib/signedRequest": typeof lib_signedRequest;
  "lib/validators": typeof lib_validators;
  "loans/activity": typeof loans_activity;
  "loans/mutations": typeof loans_mutations;
  "loans/queries": typeof loans_queries;
  "loans/rules": typeof loans_rules;
  "loans/transitions": typeof loans_transitions;
  "loans/views": typeof loans_views;
  seed: typeof seed;
  "shared/audit": typeof shared_audit;
  "shared/automation": typeof shared_automation;
  "shared/dates": typeof shared_dates;
  "shared/domain": typeof shared_domain;
  "shared/errors": typeof shared_errors;
  "shared/loans": typeof shared_loans;
  "shared/tools": typeof shared_tools;
  "tools/availability": typeof tools_availability;
  "tools/mutations": typeof tools_mutations;
  "tools/queries": typeof tools_queries;
  "tools/rules": typeof tools_rules;
  "tools/views": typeof tools_views;
  "users/mutations": typeof users_mutations;
  "users/queries": typeof users_queries;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
