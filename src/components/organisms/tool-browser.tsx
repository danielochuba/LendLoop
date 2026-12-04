"use client";

import { api } from "@convex/_generated/api";
import { CATEGORY_LABELS } from "@convex/shared/tools";
import { useQuery } from "convex/react";
import { CategoryChips } from "@/components/molecules/category-chips";
import { EmptyState } from "@/components/molecules/empty-state";
import { ToolGrid, ToolGridSkeleton } from "@/components/molecules/tool-grid";
import { useCategoryFilter } from "@/hooks/use-category-filter";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useToday } from "@/hooks/use-today";
import { BrowseToolCard } from "./browse-tool-card";

/** All listed tools for signed-in users, filterable by category (URL). */
export function ToolBrowser() {
  const { category, setCategory } = useCategoryFilter();
  const me = useCurrentUser();
  const today = useToday();
  const tools = useQuery(
    api.tools.queries.list,
    me && today ? { category, today } : "skip",
  );

  return (
    <div className="grid gap-6">
      <CategoryChips value={category} onChange={setCategory} />
      {tools === undefined || today === null ? (
        <ToolGridSkeleton />
      ) : tools.length === 0 ? (
        <EmptyState
          title={
            category
              ? `No ${CATEGORY_LABELS[category]} tools yet`
              : "No tools yet"
          }
          description="List one of yours to get the neighbourhood started."
        />
      ) : (
        <ToolGrid>
          {tools.map((tool) => (
            <li key={tool._id}>
              <BrowseToolCard tool={tool} today={today} />
            </li>
          ))}
        </ToolGrid>
      )}
    </div>
  );
}
