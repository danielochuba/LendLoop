import type { AuthConfig } from "convex/server";

/** Trusts Clerk JWTs with audience "convex"; issuer from CLERK_JWT_ISSUER_DOMAIN. */
export default {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN!,
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;
