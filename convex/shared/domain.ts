/** Shared by Convex and the UI, so rules and labels can't drift apart. */

/** From the verified Clerk token only, never from the client. */
export const ROLES = ["user", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const FALLBACK_DISPLAY_NAME = "Neighbour";
