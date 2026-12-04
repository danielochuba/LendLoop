import {
  customCtx,
  customMutation,
  customQuery,
} from "convex-helpers/server/customFunctions";
import { mutation, query } from "../_generated/server";
import { requireViewer, upsertViewer, type Viewer } from "./auth";
import { fail } from "./errors";

/**
 * Authenticated function builders. Feature code uses these instead of the raw
 * `query`/`mutation`, so the auth check cannot be forgotten. Each one injects
 * `ctx.viewer` (profile + role) resolved from the verified token.
 */

export function requireAdmin(viewer: Viewer): Viewer {
  if (viewer.role !== "admin") fail("FORBIDDEN", "Only admins can do that.");
  return viewer;
}

/** Signed-in, registered callers. */
export const userQuery = customQuery(
  query,
  customCtx(async (ctx) => ({ viewer: await requireViewer(ctx) })),
);

/** Signed-in callers; their profile is created/refreshed first. */
export const userMutation = customMutation(
  mutation,
  customCtx(async (ctx) => ({ viewer: await upsertViewer(ctx) })),
);

/** Admins only. */
export const adminQuery = customQuery(
  query,
  customCtx(async (ctx) => ({
    viewer: requireAdmin(await requireViewer(ctx)),
  })),
);

/** Admins only. */
export const adminMutation = customMutation(
  mutation,
  customCtx(async (ctx) => ({
    viewer: requireAdmin(await upsertViewer(ctx)),
  })),
);
