import { literals } from "convex-helpers/validators";
import { AUDIT_ACTIONS } from "../shared/audit";
import { AUTOMATION_KINDS, AUTOMATION_STATUSES } from "../shared/automation";
import { ROLES } from "../shared/domain";
import { LOAN_STATUSES } from "../shared/loans";
import { TOOL_CATEGORIES, TOOL_CONDITIONS } from "../shared/tools";

/** Convex validators derived from the shared domain constants. */
export const vRole = literals(...ROLES);
export const vToolCategory = literals(...TOOL_CATEGORIES);
export const vToolCondition = literals(...TOOL_CONDITIONS);
export const vLoanStatus = literals(...LOAN_STATUSES);
export const vAuditAction = literals(...AUDIT_ACTIONS);
export const vAutomationKind = literals(...AUTOMATION_KINDS);
export const vAutomationStatus = literals(...AUTOMATION_STATUSES);
