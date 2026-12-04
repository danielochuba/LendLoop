import type { AuthConfig } from "convex/server";

/**
 * Convex trusts JWTs issued by our Clerk instance.
 * `applicationID` must match the token audience ("convex"), which Clerk's
 * native Convex integration sets on the session token.
 * Set the issuer with: pnpm convex env set CLERK_JWT_ISSUER_DOMAIN <https://...clerk.accounts.dev>
 */
export default {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN!,
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;
