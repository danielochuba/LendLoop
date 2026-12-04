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
