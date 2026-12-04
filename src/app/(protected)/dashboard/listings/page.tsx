import type { Metadata } from "next";
import { EmptyState } from "@/components/molecules/empty-state";
import { PageHeader } from "@/components/molecules/page-header";

export const metadata: Metadata = { title: "My listings" };

export default function MyListingsPage() {
  return (
    <>
      <PageHeader
        title="My listings"
        description="Tools you have offered to lend."
      />
      <EmptyState
        title="No listings yet"
        description="Listing tools arrives in the next phase."
      />
    </>
  );
}
