"use client";

import { api } from "@convex/_generated/api";
import { CATEGORY_LABELS } from "@convex/shared/tools";
import { useQuery } from "convex/react";
import { Skeleton } from "@/components/atoms/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/atoms/table";
import { EmptyState } from "@/components/molecules/empty-state";
import { useCurrentUser } from "@/hooks/use-current-user";
import { formatTimestamp } from "@/lib/dates";
import { RemoveListingDialog } from "./remove-listing-dialog";

/** Every active listing, with audited removal. */
export function AdminListings() {
  const me = useCurrentUser();
  const tools = useQuery(api.admin.queries.listings, me ? {} : "skip");

  if (tools === undefined) return <Skeleton className="h-64 w-full" />;
  if (tools.length === 0) {
    return (
      <EmptyState title="No listings" description="Nothing to moderate." />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Tool</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Lender</TableHead>
          <TableHead>Listed</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tools.map((tool) => (
          <TableRow key={tool._id}>
            <TableCell>
              <p className="font-semibold">{tool.name}</p>
              <p className="text-xs text-muted-foreground">
                {CATEGORY_LABELS[tool.category]}
              </p>
            </TableCell>
            <TableCell className="max-w-sm text-muted-foreground">
              {tool.description}
            </TableCell>
            <TableCell>{tool.ownerName}</TableCell>
            <TableCell className="whitespace-nowrap">
              {formatTimestamp(tool._creationTime)}
            </TableCell>
            <TableCell className="text-right">
              <RemoveListingDialog toolId={tool._id} toolName={tool.name} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
