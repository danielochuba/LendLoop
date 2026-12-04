import type { Metadata } from "next";
import { EmptyState } from "@/components/molecules/empty-state";
import { PageHeader } from "@/components/molecules/page-header";

export const metadata: Metadata = { title: "My requests" };

export default function MyRequestsPage() {
  return (
    <>
      <PageHeader
        title="My requests"
        description="Tools you have asked to borrow."
      />
      <EmptyState
        title="No requests yet"
        description="Borrowing arrives in a later phase."
      />
    </>
  );
}
