import { useAuth } from "@clerk/nextjs";

/** For showing UI only; Convex enforces the role. */
export function useIsAdmin(): boolean {
  const { sessionClaims } = useAuth();
  return sessionClaims?.role === "admin";
}
