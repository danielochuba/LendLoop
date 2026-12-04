"use client";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { AUDIT_LIMITS } from "@convex/shared/audit";
import { useState } from "react";
import { Button } from "@/components/atoms/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/atoms/dialog";
import { Textarea } from "@/components/atoms/textarea";
import { FormField } from "@/components/molecules/form-field";
import { useRunMutation } from "@/hooks/use-run-mutation";

type Props = { toolId: Id<"tools">; toolName: string };

/** Admin moderation: remove any listing, with a reason for the audit log. */
export function RemoveListingDialog({ toolId, toolName }: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const remove = useRunMutation(api.admin.mutations.removeTool);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const outcome = await remove.run(
      { toolId, reason },
      ({ declinedRequests }) =>
        declinedRequests > 0
          ? `Listing removed. ${declinedRequests} pending request(s) declined.`
          : "Listing removed.",
    );
    if (!outcome.ok) return;
    setOpen(false);
    setReason("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost">Remove</Button>} />
      <DialogContent>
        <form onSubmit={onSubmit} className="grid gap-6">
          <DialogHeader>
            <DialogTitle>Remove &ldquo;{toolName}&rdquo;?</DialogTitle>
            <DialogDescription>
              It leaves the catalogue and pending requests are declined. Active
              loans stay until returned. Your reason goes in the audit log.
            </DialogDescription>
          </DialogHeader>
          <FormField id="remove-reason" label="Reason">
            <Textarea
              id="remove-reason"
              required
              rows={3}
              maxLength={AUDIT_LIMITS.REASON_MAX}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </FormField>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button
              type="submit"
              variant="destructive"
              disabled={remove.pending}
            >
              Remove listing
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
