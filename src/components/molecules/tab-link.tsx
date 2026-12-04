"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** Section tab on light backgrounds; active only on its exact path. */
export function TabLink({
  href,
  children,
}: React.PropsWithChildren<{ href: string }>) {
  const active = usePathname() === href;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "-mb-px border-b-2 border-transparent px-1 py-2 text-sm font-semibold whitespace-nowrap",
        "text-muted-foreground transition-colors hover:text-foreground",
        active && "border-primary text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
