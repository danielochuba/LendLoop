import type { UserIdentity } from "convex/server";
import type { Doc } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { FALLBACK_DISPLAY_NAME, type Role } from "../shared/domain";
import { fail } from "./errors";

export type Viewer = { user: Doc<"users">; role: Role };

/** Only an exact "admin" claim grants admin; anything else is a plain user. */
export function roleFromIdentity(identity: UserIdentity): Role {
  return identity.role === "admin" ? "admin" : "user";
}

function profileFromIdentity(identity: UserIdentity) {
  return {
    name: identity.name ?? FALLBACK_DISPLAY_NAME,
    email: identity.email,
  };
}

function findUser(ctx: QueryCtx, tokenIdentifier: string) {
  return ctx.db
    .query("users")
    .withIndex("by_tokenIdentifier", (q) =>
      q.eq("tokenIdentifier", tokenIdentifier),
    )
    .unique();
}

async function requireIdentity(ctx: QueryCtx): Promise<UserIdentity> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) fail("UNAUTHENTICATED", "Please sign in to continue.");
  return identity;
}

export async function getViewer(ctx: QueryCtx): Promise<Viewer | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  const user = await findUser(ctx, identity.tokenIdentifier);
  return user ? { user, role: roleFromIdentity(identity) } : null;
}

export async function requireViewer(ctx: QueryCtx): Promise<Viewer> {
  const identity = await requireIdentity(ctx);
  const user = await findUser(ctx, identity.tokenIdentifier);
  if (!user) fail("NOT_REGISTERED", "Your account is still being set up.");
  return { user, role: roleFromIdentity(identity) };
}

/** Upserts the caller's profile from the verified token; identity never comes from arguments. */
export async function upsertViewer(ctx: MutationCtx): Promise<Viewer> {
  const identity = await requireIdentity(ctx);
  const role = roleFromIdentity(identity);
  const profile = profileFromIdentity(identity);
  const existing = await findUser(ctx, identity.tokenIdentifier);

  if (!existing) {
    const id = await ctx.db.insert("users", {
      tokenIdentifier: identity.tokenIdentifier,
      ...profile,
      isTrustedLender: false,
    });
    const user = await ctx.db.get("users", id);
    if (!user) fail("NOT_FOUND", "Profile could not be created.");
    return { user, role };
  }

  if (existing.name !== profile.name || existing.email !== profile.email) {
    await ctx.db.patch("users", existing._id, profile);
  }
  return { user: { ...existing, ...profile }, role };
}
