import { api } from "@convex/_generated/api";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useEffect } from "react";

/**
 * Makes sure the signed-in user has a Convex profile, then returns it
 * (reactively). `undefined` while loading, `null` when signed out or while
 * the profile is being created, so callers can skip personal queries.
 */
export function useCurrentUser() {
  const { isAuthenticated } = useConvexAuth();
  const ensureCurrent = useMutation(api.users.mutations.ensureCurrent);
  const me = useQuery(api.users.queries.me, isAuthenticated ? {} : "skip");

  useEffect(() => {
    if (isAuthenticated && me === null) void ensureCurrent({});
  }, [isAuthenticated, me, ensureCurrent]);

  return isAuthenticated ? me : null;
}
