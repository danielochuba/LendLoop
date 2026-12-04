import type { Id } from "../_generated/dataModel";
import type { Viewer } from "./auth";
import { fail } from "./errors";

/**
 * Ownership checks used inside feature mutations. They compare server-side
 * ids from the database with the caller's id from the verified token.
 */

export function isAdmin(viewer: Viewer): boolean {
  return viewer.role === "admin";
}

export function isOwner(viewer: Viewer, ownerId: Id<"users">): boolean {
  return viewer.user._id === ownerId;
}

/** Only the owner may act (admins included: no override). */
export function assertOwner(viewer: Viewer, ownerId: Id<"users">): void {
  if (!isOwner(viewer, ownerId)) {
    fail("FORBIDDEN", "You can only manage your own items.");
  }
}

/** The owner or an admin may act (e.g. removing a listing). */
export function assertOwnerOrAdmin(viewer: Viewer, ownerId: Id<"users">): void {
  if (!isOwner(viewer, ownerId) && !isAdmin(viewer)) {
    fail("FORBIDDEN", "You can only manage your own items.");
  }
}
