import type { Metadata } from "next";
import { EmptyState } from "@/components/molecules/empty-state";
import { PageHeader } from "@/components/molecules/page-header";

export const metadata: Metadata = { title: "Incoming requests" };

export default function IncomingRequestsPage() {
  return (
    <>
      <PageHeader
        title="Incoming requests"
        description="Requests to borrow your tools, waiting for your decision."
      />
      <EmptyState
        title="Nothing to review"
        description="Borrowing arrives in a later phase."
      />
    </>
  );
}
