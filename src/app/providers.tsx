"use client";

import { useAuth } from "@clerk/nextjs";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
if (!convexUrl) {
  throw new Error("NEXT_PUBLIC_CONVEX_URL is not set. Run `pnpm convex dev`.");
}

const convex = new ConvexReactClient(convexUrl);

/**
 * Sends the Clerk session token with every Convex request, so Convex
 * functions can identify the caller via ctx.auth.getUserIdentity().
 */
export function ConvexClientProvider({ children }: React.PropsWithChildren) {
  return (
    <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
      {children}
    </ConvexProviderWithClerk>
  );
}
