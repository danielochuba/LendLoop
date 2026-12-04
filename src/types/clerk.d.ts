export {};

/**
 * Custom claims added to the Clerk session token
 * (Clerk Dashboard -> Sessions -> Customize session token):
 *   { "role": "{{user.public_metadata.role}}" }
 * `publicMetadata` is only writable server-side, so users cannot grant themselves a role.
 */
declare global {
  interface CustomJwtSessionClaims {
    role?: "admin";
  }
}
