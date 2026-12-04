"use client";

import { useCurrentUser } from "@/hooks/use-current-user";

/**
 * Greets the signed-in user by the name stored in Convex. Rendering it also
 * registers the profile on first sign-in (see useCurrentUser).
 */
export function UserBadge() {
  const me = useCurrentUser();
  if (!me) return null;

  return (
    <span className="hidden text-sm text-inverse-foreground/80 sm:inline">
      {me.name}
      {me.role === "admin" && (
        <span className="ml-2 rounded-sm bg-accent px-1.5 py-0.5 text-xs font-semibold text-accent-foreground">
          Admin
        </span>
      )}
    </span>
  );
}
