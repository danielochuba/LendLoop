"use client";

import { api } from "@convex/_generated/api";
import { useQuery } from "convex/react";
import { EmptyState } from "@/components/molecules/empty-state";
import { ToolCard } from "@/components/molecules/tool-card";
import { ToolGrid, ToolGridSkeleton } from "@/components/molecules/tool-grid";

/** Read-only public catalogue: name and category only, no owner details. */
export function PublicToolGrid() {
  const tools = useQuery(api.tools.queries.listPublic, {});

  if (tools === undefined) return <ToolGridSkeleton count={3} />;
  if (tools.length === 0) {
    return (
      <EmptyState
        title="Nothing listed yet"
        description="Be the first neighbour to lend a tool."
      />
    );
  }

  return (
    <ToolGrid>
      {tools.map((tool) => (
        <li key={tool._id}>
          <ToolCard name={tool.name} category={tool.category} />
        </li>
      ))}
    </ToolGrid>
  );
}
