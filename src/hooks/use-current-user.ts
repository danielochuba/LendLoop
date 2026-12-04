import { api } from "@convex/_generated/api";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useEffect } from "react";

/** Ensures a Convex profile exists; null when signed out or still being created. */
export function useCurrentUser() {
  const { isAuthenticated } = useConvexAuth();
  const ensureCurrent = useMutation(api.users.mutations.ensureCurrent);
  const me = useQuery(api.users.queries.me, isAuthenticated ? {} : "skip");

  useEffect(() => {
    if (isAuthenticated && me === null) void ensureCurrent({});
  }, [isAuthenticated, me, ensureCurrent]);

  return isAuthenticated ? me : null;
}
