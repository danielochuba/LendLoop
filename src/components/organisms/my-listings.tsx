"use client";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { Button } from "@/components/atoms/button";
import { ConfirmDialog } from "@/components/molecules/confirm-dialog";
import { EmptyState } from "@/components/molecules/empty-state";
import { ToolCard } from "@/components/molecules/tool-card";
import { ToolGrid, ToolGridSkeleton } from "@/components/molecules/tool-grid";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useRunMutation } from "@/hooks/use-run-mutation";
import { ToolFormDialog } from "./tool-form-dialog";

/** The caller's own listings with edit and delete actions. */
export function MyListings() {
  const me = useCurrentUser();
  const tools = useQuery(api.tools.queries.mine, me ? {} : "skip");
  const remove = useRunMutation(api.tools.mutations.remove);

  const onDelete = async (toolId: Id<"tools">) =>
    (await remove.run({ toolId }, "Listing deleted.")).ok;

  if (tools === undefined) return <ToolGridSkeleton count={3} />;
  if (tools.length === 0) {
    return (
      <EmptyState
        title="You haven't listed anything yet"
        description="Got a drill gathering dust? Lend it to a neighbour."
        action={<ToolFormDialog trigger={<Button>List a tool</Button>} />}
      />
    );
  }

  return (
    <ToolGrid>
      {tools.map((tool) => (
        <li key={tool._id}>
          <ToolCard
            {...tool}
            actions={
              <>
                <ToolFormDialog
                  tool={tool}
                  trigger={<Button variant="outline">Edit</Button>}
                />
                <ConfirmDialog
                  trigger={<Button variant="ghost">Delete</Button>}
                  title={`Delete "${tool.name}"?`}
                  description="It will disappear from the catalogue. Past loans stay on record."
                  confirmLabel="Delete listing"
                  pending={remove.pending}
                  onConfirm={() => onDelete(tool._id)}
                />
              </>
            }
          />
        </li>
      ))}
    </ToolGrid>
  );
}
