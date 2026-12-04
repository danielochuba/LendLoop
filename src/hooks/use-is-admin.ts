import { useAuth } from "@clerk/nextjs";

/**
 * Reads the `role` claim from the Clerk session token.
 * For showing or hiding UI only. Convex functions enforce the role.
 */
export function useIsAdmin(): boolean {
  const { sessionClaims } = useAuth();
  return sessionClaims?.role === "admin";
}
