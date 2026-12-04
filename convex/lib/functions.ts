import {
  customCtx,
  customMutation,
  customQuery,
} from "convex-helpers/server/customFunctions";
import { mutation, query } from "../_generated/server";
import { requireViewer, upsertViewer, type Viewer } from "./auth";
import { fail } from "./errors";

/** Auth-wrapped builders: every public function uses one, so the check can't be forgotten. */

export function requireAdmin(viewer: Viewer): Viewer {
  if (viewer.role !== "admin") fail("FORBIDDEN", "Only admins can do that.");
  return viewer;
}

export const userQuery = customQuery(
  query,
  customCtx(async (ctx) => ({ viewer: await requireViewer(ctx) })),
);

export const userMutation = customMutation(
  mutation,
  customCtx(async (ctx) => ({ viewer: await upsertViewer(ctx) })),
);

export const adminQuery = customQuery(
  query,
  customCtx(async (ctx) => ({
    viewer: requireAdmin(await requireViewer(ctx)),
  })),
);

export const adminMutation = customMutation(
  mutation,
  customCtx(async (ctx) => ({
    viewer: requireAdmin(await upsertViewer(ctx)),
  })),
);
