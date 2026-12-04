"use client";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Button } from "@/components/atoms/button";
import { ConfirmDialog } from "@/components/molecules/confirm-dialog";
import { useRunMutation } from "@/hooks/use-run-mutation";

type Props = { loanId: Id<"loans">; toolName: string };

/** Lets a borrower withdraw a pending request. */
export function CancelRequestButton({ loanId, toolName }: Props) {
  const cancel = useRunMutation(api.loans.mutations.cancel);

  return (
    <ConfirmDialog
      trigger={<Button variant="outline">Cancel request</Button>}
      title={`Cancel your request for "${toolName}"?`}
      description="The owner will no longer see it as waiting for a decision."
      confirmLabel="Cancel request"
      pending={cancel.pending}
      onConfirm={async () =>
        (await cancel.run({ loanId }, "Request cancelled.")).ok
      }
    />
  );
}
