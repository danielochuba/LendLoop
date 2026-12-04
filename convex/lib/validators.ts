import { literals } from "convex-helpers/validators";
import { ROLES } from "../shared/domain";

/** Convex validators derived from the shared domain constants. */
export const vRole = literals(...ROLES);
