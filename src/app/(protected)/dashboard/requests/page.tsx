import type { Metadata } from "next";
import { PageHeader } from "@/components/molecules/layout/page-header";
import { MyRequestsList } from "@/components/organisms/loans/my-requests-list";

export const metadata: Metadata = { title: "My requests" };

export default function MyRequestsPage() {
  return (
    <>
      <PageHeader
        title="My requests"
        description="Tools you have asked to borrow, and where each request stands."
      />
      <MyRequestsList />
    </>
  );
}
