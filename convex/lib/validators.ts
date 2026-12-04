import { literals } from "convex-helpers/validators";
import { ROLES } from "../shared/domain";
import { TOOL_CATEGORIES, TOOL_CONDITIONS } from "../shared/tools";

/** Convex validators derived from the shared domain constants. */
export const vRole = literals(...ROLES);
export const vToolCategory = literals(...TOOL_CATEGORIES);
export const vToolCondition = literals(...TOOL_CONDITIONS);
