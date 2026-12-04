"use client";

import { api } from "@convex/_generated/api";
import { useQuery } from "convex/react";
import Link from "next/link";
import { buttonVariants } from "@/components/atoms/button";
import { EmptyState } from "@/components/molecules/empty-state";
import { LoanCard } from "@/components/molecules/loan-card";
import { LoanList, LoanListSkeleton } from "@/components/molecules/loan-list";
import { ROUTES } from "@/config/routes";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useNow } from "@/hooks/use-now";
import { useToday } from "@/hooks/use-today";
import { CancelRequestButton } from "./cancel-request-button";

/** Everything the caller asked to borrow, with cancel while pending. */
export function MyRequestsList() {
  const me = useCurrentUser();
  const today = useToday();
  const now = useNow();
  const loans = useQuery(
    api.loans.queries.myRequests,
    me && today ? { today } : "skip",
  );

  if (loans === undefined) return <LoanListSkeleton />;
  if (loans.length === 0) {
    return (
      <EmptyState
        title="No requests yet"
        description="Find something useful and ask to borrow it."
        action={
          <Link href={ROUTES.TOOLS.ROOT} className={buttonVariants()}>
            Browse tools
          </Link>
        }
      />
    );
  }

  return (
    <LoanList>
      {loans.map((loan) => (
        <li key={loan._id}>
          <LoanCard
            {...loan}
            counterpartLabel="Lent by"
            viewer="borrower"
            now={now}
            actions={
              loan.status === "pending" && (
                <CancelRequestButton
                  loanId={loan._id}
                  toolName={loan.tool.name}
                />
              )
            }
          />
        </li>
      ))}
    </LoanList>
  );
}
