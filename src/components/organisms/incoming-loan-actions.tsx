"use client";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { LoanStatus } from "@convex/shared/loans";
import { Button } from "@/components/atoms/button";
import { ConfirmDialog } from "@/components/molecules/confirm-dialog";
import { useRunMutation } from "@/hooks/use-run-mutation";

type Props = { loanId: Id<"loans">; status: LoanStatus; toolName: string };

/**
 * Owner actions for one request. Shown only for the statuses that allow
 * them; the server enforces ownership and the state machine regardless.
 */
export function IncomingLoanActions({ loanId, status, toolName }: Props) {
  const approve = useRunMutation(api.loans.mutations.approve);
  const decline = useRunMutation(api.loans.mutations.decline);
  const markReturned = useRunMutation(api.loans.mutations.markReturned);

  if (status === "pending") {
    return (
      <>
        <Button
          disabled={approve.pending}
          onClick={() => approve.run({ loanId }, "Request approved.")}
        >
          Approve
        </Button>
        <ConfirmDialog
          trigger={<Button variant="outline">Decline</Button>}
          title={`Decline this request for "${toolName}"?`}
          description="The borrower will be notified. This can't be undone."
          confirmLabel="Decline request"
          pending={decline.pending}
          onConfirm={async () =>
            (await decline.run({ loanId }, "Request declined.")).ok
          }
        />
      </>
    );
  }

  if (status === "approved") {
    return (
      <Button
        variant="outline"
        disabled={markReturned.pending}
        onClick={() => markReturned.run({ loanId }, "Marked as returned.")}
      >
        Mark returned
      </Button>
    );
  }

  return null;
}
