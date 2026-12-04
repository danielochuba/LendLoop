"use client";

import { api } from "@convex/_generated/api";
import { AUDIT_ACTION_LABELS } from "@convex/shared/audit";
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

/** Recent admin actions: who did what, to whom, and why. */
export function AdminAuditLog() {
  const me = useCurrentUser();
  const entries = useQuery(api.admin.auditLog.list, me ? {} : "skip");

  if (entries === undefined) return <Skeleton className="h-64 w-full" />;
  if (entries.length === 0) {
    return (
      <EmptyState
        title="No admin actions yet"
        description="Removals, Trusted Lender changes and notification retries are recorded here."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>When</TableHead>
          <TableHead>Admin</TableHead>
          <TableHead>Action</TableHead>
          <TableHead>Subject</TableHead>
          <TableHead>Reason</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map((entry) => (
          <TableRow key={entry._id}>
            <TableCell className="whitespace-nowrap">
              {formatTimestamp(entry._creationTime)}
            </TableCell>
            <TableCell>{entry.actorName}</TableCell>
            <TableCell className="font-semibold">
              {AUDIT_ACTION_LABELS[entry.action]}
            </TableCell>
            <TableCell>{entry.subject}</TableCell>
            <TableCell className="max-w-sm text-muted-foreground">
              {entry.reason ?? "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
