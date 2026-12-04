import { Suspense } from "react";
import { PageHeader } from "@/components/molecules/layout/page-header";
import { TabLink } from "@/components/molecules/layout/tab-link";
import { ADMIN_NAV } from "@/config/navigation";

/** Gated twice: the proxy redirects non-admins and every admin function re-checks. */
export function AdminShell({ children }: React.PropsWithChildren) {
  return (
    <>
      <PageHeader
        title="Admin"
        description="Moderate listings, review all loans and mark Trusted Lenders."
      />
      <nav
        aria-label="Admin"
        className="mb-8 flex gap-6 overflow-x-auto border-b"
      >
        {/* Active-tab state reads the URL, so it streams in. */}
        <Suspense fallback={null}>
          {ADMIN_NAV.map((item) => (
            <TabLink key={item.href} href={item.href}>
              {item.label}
            </TabLink>
          ))}
        </Suspense>
      </nav>
      {children}
    </>
  );
}
