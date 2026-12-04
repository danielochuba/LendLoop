import type { Metadata } from "next";
import { Suspense } from "react";
import { Button } from "@/components/atoms/button";
import { PageHeader } from "@/components/molecules/layout/page-header";
import { ToolGridSkeleton } from "@/components/molecules/tools/tool-grid";
import { ToolBrowser } from "@/components/organisms/tools/tool-browser";
import { ToolFormDialog } from "@/components/organisms/tools/tool-form-dialog";

export const metadata: Metadata = { title: "Tools" };

export default function ToolsPage() {
  return (
    <>
      <PageHeader
        title="Tools"
        description="Everything your neighbours are happy to lend."
        actions={
          <ToolFormDialog trigger={<Button size="lg">List a tool</Button>} />
        }
      />
      {/* The category filter reads the URL, so it streams in after the shell. */}
      <Suspense fallback={<ToolGridSkeleton />}>
        <ToolBrowser />
      </Suspense>
    </>
  );
}
