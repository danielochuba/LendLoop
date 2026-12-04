import type { Metadata } from "next";
import { EmptyState } from "@/components/molecules/empty-state";
import { PageHeader } from "@/components/molecules/page-header";

export const metadata: Metadata = { title: "Admin" };

// Reachable only with the `admin` role claim (src/proxy.ts); data access is
// separately enforced in Convex admin functions.
export default function AdminPage() {
  return (
    <>
      <PageHeader
        title="Admin"
        description="Moderate listings, review all loans and mark Trusted Lenders."
      />
      <EmptyState
        title="Admin tools"
        description="Admin features arrive in a later phase."
      />
    </>
  );
}
