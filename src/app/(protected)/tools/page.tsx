import type { Metadata } from "next";
import { EmptyState } from "@/components/molecules/empty-state";
import { PageHeader } from "@/components/molecules/page-header";

export const metadata: Metadata = { title: "Tools" };

export default function ToolsPage() {
  return (
    <>
      <PageHeader
        title="Tools"
        description="Everything your neighbours are happy to lend, with live availability."
      />
      <EmptyState
        title="No tools yet"
        description="Listings arrive in the next phase."
      />
    </>
  );
}
