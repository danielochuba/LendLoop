"use client";

import { NavLink } from "@/components/molecules/nav-link";
import { APP_NAV } from "@/config/navigation";
import { useIsAdmin } from "@/hooks/use-is-admin";

/** Signed-in navigation. Admin links are hidden for others (and blocked server-side). */
export function AppNav() {
  const isAdmin = useIsAdmin();
  const items = APP_NAV.filter((item) => !item.adminOnly || isAdmin);

  return (
    <nav aria-label="Main" className="flex items-center gap-6 overflow-x-auto">
      {items.map((item) => (
        <NavLink key={item.href} href={item.href}>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
