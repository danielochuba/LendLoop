"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** Header navigation link with an accent underline on the active section. */
export function NavLink({
  href,
  children,
}: React.PropsWithChildren<{ href: string }>) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "border-b-2 border-transparent py-1 text-sm font-semibold whitespace-nowrap",
        "text-inverse-foreground/80 transition-colors hover:text-inverse-foreground",
        active && "border-accent text-inverse-foreground",
      )}
    >
      {children}
    </Link>
  );
}
