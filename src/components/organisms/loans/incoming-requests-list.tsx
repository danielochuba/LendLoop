"use client";

import { api } from "@convex/_generated/api";
import { useQuery } from "convex/react";
import { EmptyState } from "@/components/molecules/common/empty-state";
import { LoanCard } from "@/components/molecules/loans/loan-card";
import {
  LoanList,
  LoanListSkeleton,
} from "@/components/molecules/loans/loan-list";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useNow } from "@/hooks/use-now";
import { useToday } from "@/hooks/use-today";
import { IncomingLoanActions } from "./incoming-loan-actions";

export function IncomingRequestsList() {
  const me = useCurrentUser();
  const today = useToday();
  const now = useNow();
  const loans = useQuery(
    api.loans.queries.incoming,
    me && today ? { today } : "skip",
  );

  if (loans === undefined) return <LoanListSkeleton />;
  if (loans.length === 0) {
    return (
      <EmptyState
        title="Nothing to review"
        description="When a neighbour asks to borrow one of your tools, it shows up here."
      />
    );
  }

  return (
    <LoanList>
      {loans.map((loan) => (
        <li key={loan._id}>
          <LoanCard
            {...loan}
            counterpartLabel="Requested by"
            viewer="owner"
            now={now}
            actions={
              <IncomingLoanActions
                loanId={loan._id}
                status={loan.status}
                toolName={loan.tool.name}
              />
            }
          />
        </li>
      ))}
    </LoanList>
  );
}
