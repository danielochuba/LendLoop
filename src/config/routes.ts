/** The only place paths are written; ESLint rejects route literals elsewhere. */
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

export const DEFAULT_SIGNED_IN_ROUTE = ROUTES.TOOLS.ROOT;

/** Reachable without signing in (each also covers its sub-paths). */
export const PUBLIC_ROUTES: readonly string[] = [
  ROUTES.HOME,
  ROUTES.AUTH.LOGIN,
  ROUTES.AUTH.REGISTER,
];

/** Require the `admin` role (each also covers its sub-paths). */
export const ADMIN_ROUTES: readonly string[] = [ROUTES.ADMIN.ROOT];
