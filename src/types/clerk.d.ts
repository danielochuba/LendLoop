export {};

/** Session token claim `{ "role": "{{user.public_metadata.role}}" }`, writable only server-side. */
declare global {
  interface CustomJwtSessionClaims {
    role?: "admin";
  }
}
