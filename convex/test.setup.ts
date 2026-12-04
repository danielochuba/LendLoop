/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import schema from "./schema";

// Every Convex module, including _generated. Files with multiple dots
// (tests, this file, *.d.ts) are excluded, matching what Convex deploys.
export const modules = import.meta.glob([
  "./**/*.ts",
  "./**/*.js",
  "!./**/*.*.ts",
]);

/** A fresh in-memory Convex backend for one test. */
export function setupTest() {
  return convexTest(schema, modules);
}

/** The profile id for a test identity (after it has been registered). */
export async function userIdOf(
  t: ReturnType<typeof setupTest>,
  who: keyof typeof IDENTITIES,
) {
  const user = await t.run((ctx) =>
    ctx.db
      .query("users")
      .withIndex("by_tokenIdentifier", (q) =>
        q.eq("tokenIdentifier", IDENTITIES[who].tokenIdentifier),
      )
      .unique(),
  );
  if (!user) throw new Error(`${who} is not registered`);
  return user._id;
}

/** Identities shaped like Clerk session tokens (`role` is a custom claim). */
export const IDENTITIES = {
  alice: {
    tokenIdentifier: "clerk|alice",
    name: "Alice",
    email: "alice@example.com",
  },
  bob: { tokenIdentifier: "clerk|bob", name: "Bob", email: "bob@example.com" },
  admin: {
    tokenIdentifier: "clerk|admin",
    name: "Ada Admin",
    email: "admin@example.com",
    role: "admin",
  },
} as const;
