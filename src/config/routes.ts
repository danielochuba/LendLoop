/**
 * Single source of truth for every navigable path in the app.
 * Links, redirects, Clerk URLs, navigation and the proxy all read from here;
 * ESLint rejects route string literals anywhere else.
 */
export const ROUTES = {
  HOME: "/",
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
  },
  TOOLS: {
    ROOT: "/tools",
  },
  DASHBOARD: {
    LISTINGS: "/dashboard/listings",
    REQUESTS: "/dashboard/requests",
    INCOMING: "/dashboard/incoming",
  },
  ADMIN: {
    ROOT: "/admin",
    LISTINGS: "/admin/listings",
    LOANS: "/admin/loans",
    USERS: "/admin/users",
    AUTOMATION: "/admin/automation",
    AUDIT: "/admin/audit",
  },
} as const;

/** Where users land after signing in or up. */
export const DEFAULT_SIGNED_IN_ROUTE = ROUTES.TOOLS.ROOT;

/** Reachable without signing in (each also covers its sub-paths). */
export const PUBLIC_ROUTES: readonly string[] = [
  ROUTES.HOME,
  ROUTES.AUTH.LOGIN,
  ROUTES.AUTH.REGISTER,
];

/** Require the `admin` role (each also covers its sub-paths). */
export const ADMIN_ROUTES: readonly string[] = [ROUTES.ADMIN.ROOT];
