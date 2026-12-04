import type { Metadata } from "next";
import { PageHeader } from "@/components/molecules/layout/page-header";
import { IncomingRequestsList } from "@/components/organisms/loans/incoming-requests-list";

export const metadata: Metadata = { title: "Incoming requests" };

export default function IncomingRequestsPage() {
  return (
    <>
      <PageHeader
        title="Incoming requests"
        description="Requests to borrow your tools: approve or decline, then mark them returned."
      />
      <IncomingRequestsList />
    </>
  );
}
