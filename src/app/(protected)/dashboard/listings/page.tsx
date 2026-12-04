import type { Metadata } from "next";
import { Button } from "@/components/atoms/button";
import { PageHeader } from "@/components/molecules/page-header";
import { MyListings } from "@/components/organisms/my-listings";
import { ToolFormDialog } from "@/components/organisms/tool-form-dialog";

export const metadata: Metadata = { title: "My listings" };

export default function MyListingsPage() {
  return (
    <>
      <PageHeader
        title="My listings"
        description="Tools you have offered to lend."
        actions={
          <ToolFormDialog trigger={<Button size="lg">List a tool</Button>} />
        }
      />
      <MyListings />
    </>
  );
}
