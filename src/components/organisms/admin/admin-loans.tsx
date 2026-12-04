"use client";

import { api } from "@convex/_generated/api";
import type { LoanStatus } from "@convex/shared/loans";
import { useQuery } from "convex/react";
import { useState } from "react";
import { Skeleton } from "@/components/atoms/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/atoms/table";
import { EmptyState } from "@/components/molecules/common/empty-state";
import { LoanStatusBadge } from "@/components/molecules/loans/loan-status-badge";
import { LoanStatusSelect } from "@/components/molecules/loans/loan-status-select";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useToday } from "@/hooks/use-today";
import { formatDateRange } from "@/lib/dates";

/** Read-only: admins oversee loans but don't decide them. */
export function AdminLoans() {
  const me = useCurrentUser();
  const today = useToday();
  const [status, setStatus] = useState<LoanStatus | undefined>();
  const loans = useQuery(
    api.admin.loans.list,
    me && today ? { today, status } : "skip",
  );

  return (
    <div className="grid gap-4">
      <LoanStatusSelect value={status} onChange={setStatus} />
      {loans === undefined ? (
        <Skeleton className="h-64 w-full" />
      ) : loans.length === 0 ? (
        <EmptyState
          title="No loans"
          description="Nothing matches this filter."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tool</TableHead>
              <TableHead>Lender</TableHead>
              <TableHead>Borrower</TableHead>
              <TableHead>Dates</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loans.map((loan) => (
              <TableRow key={loan._id}>
                <TableCell className="font-semibold">
                  {loan.tool.name}
                </TableCell>
                <TableCell>{loan.ownerName}</TableCell>
                <TableCell>{loan.borrowerName}</TableCell>
                <TableCell className="whitespace-nowrap">
                  {formatDateRange(loan.startDate, loan.endDate)}
                </TableCell>
                <TableCell>
                  <LoanStatusBadge
                    status={loan.status}
                    isOverdue={loan.isOverdue}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
