"use client";

import { api } from "@convex/_generated/api";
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
import { TrustedBadge } from "@/components/molecules/trusted-badge";
import { useCurrentUser } from "@/hooks/use-current-user";
import { formatTimestamp } from "@/lib/dates";
import { TrustToggle } from "./trust-toggle";

/** Members and their Trusted Lender status. Emails are admin-only. */
export function AdminUsers() {
  const me = useCurrentUser();
  const users = useQuery(api.admin.queries.users, me ? {} : "skip");

  if (users === undefined) return <Skeleton className="h-64 w-full" />;
  if (users.length === 0) return <EmptyState title="No members yet" />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Joined</TableHead>
          <TableHead>Trust</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user._id}>
            <TableCell className="font-semibold">{user.name}</TableCell>
            <TableCell className="text-muted-foreground">
              {user.email ?? "—"}
            </TableCell>
            <TableCell className="whitespace-nowrap">
              {formatTimestamp(user._creationTime)}
            </TableCell>
            <TableCell>{user.isTrustedLender && <TrustedBadge />}</TableCell>
            <TableCell className="text-right">
              <TrustToggle
                userId={user._id}
                name={user.name}
                trusted={user.isTrustedLender}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
