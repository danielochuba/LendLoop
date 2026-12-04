"use client";

import { api } from "@convex/_generated/api";
import { CATEGORY_LABELS } from "@convex/shared/tools";
import { useQuery } from "convex/react";
import { Badge } from "@/components/atoms/badge";
import { CategoryChips } from "@/components/molecules/category-chips";
import { EmptyState } from "@/components/molecules/empty-state";
import { ToolCard } from "@/components/molecules/tool-card";
import { ToolGrid, ToolGridSkeleton } from "@/components/molecules/tool-grid";
import { useCategoryFilter } from "@/hooks/use-category-filter";
import { useCurrentUser } from "@/hooks/use-current-user";

/** All listed tools for signed-in users, filterable by category (URL). */
export function ToolBrowser() {
  const { category, setCategory } = useCategoryFilter();
  const me = useCurrentUser();
  const tools = useQuery(api.tools.queries.list, me ? { category } : "skip");

  return (
    <div className="grid gap-6">
      <CategoryChips value={category} onChange={setCategory} />
      {tools === undefined ? (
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
              <ToolCard
                {...tool}
                badges={
                  tool.isMine && <Badge variant="outline">Your listing</Badge>
                }
              />
            </li>
          ))}
        </ToolGrid>
      )}
    </div>
  );
}
