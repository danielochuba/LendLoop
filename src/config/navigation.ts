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

/** Tabs inside the admin area. */
export const ADMIN_NAV: readonly NavItem[] = [
  { label: "Listings", href: ROUTES.ADMIN.LISTINGS },
  { label: "Loans", href: ROUTES.ADMIN.LOANS },
  { label: "Users", href: ROUTES.ADMIN.USERS },
  { label: "Automation", href: ROUTES.ADMIN.AUTOMATION },
  { label: "Audit log", href: ROUTES.ADMIN.AUDIT },
];
