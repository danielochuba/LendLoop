/**
 * Domain constants shared by Convex functions and the Next.js UI,
 * so validation rules and labels can never drift apart.
 */

/**
 * Roles come from the verified Clerk token (`role` claim set from
 * publicMetadata). They are never stored in or accepted from the client.
 */
export const ROLES = ["user", "admin"] as const;
export type Role = (typeof ROLES)[number];

/** Shown when a profile has no name in Clerk. */
export const FALLBACK_DISPLAY_NAME = "Neighbour";
