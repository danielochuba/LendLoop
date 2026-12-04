import { ROUTES } from "./routes";

export type NavItem = {
  label: string;
  href: string;
  /** Hidden from non-admins. Visibility only: access is enforced server-side. */
  adminOnly?: boolean;
};

export const APP_NAV: readonly NavItem[] = [
  { label: "Tools", href: ROUTES.TOOLS.ROOT },
  { label: "My listings", href: ROUTES.DASHBOARD.LISTINGS },
  { label: "My requests", href: ROUTES.DASHBOARD.REQUESTS },
  { label: "Incoming", href: ROUTES.DASHBOARD.INCOMING },
  { label: "Admin", href: ROUTES.ADMIN.ROOT, adminOnly: true },
];
