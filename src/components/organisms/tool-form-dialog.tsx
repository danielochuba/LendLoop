"use client";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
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
import {
  EMPTY_TOOL,
  ToolFormFields,
  type ToolFormValues,
} from "@/components/molecules/tool-form-fields";
import { useRunMutation } from "@/hooks/use-run-mutation";

type Props = {
  trigger: React.ReactElement;
  /** Pass an existing listing to edit it; omit to create a new one. */
  tool?: ToolFormValues & { _id: Id<"tools"> };
};

/** Create or edit a listing. Ownership is checked again on the server. */
export function ToolFormDialog({ trigger, tool }: Props) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<ToolFormValues>(tool ?? EMPTY_TOOL);
  const create = useRunMutation(api.tools.mutations.create);
  const update = useRunMutation(api.tools.mutations.update);
  const pending = create.pending || update.pending;

  const onOpenChange = (next: boolean) => {
    if (next) setValues(tool ?? EMPTY_TOOL);
    setOpen(next);
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const outcome = tool
      ? await update.run({ toolId: tool._id, ...values }, "Listing updated.")
      : await create.run(values, "Tool listed. Thanks for sharing!");
    if (outcome.ok) setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} className="grid gap-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-light">
              {tool ? "Edit listing" : "List a tool"}
            </DialogTitle>
            <DialogDescription>
              Neighbours see the name, category, condition and description.
            </DialogDescription>
          </DialogHeader>
          <ToolFormFields values={values} onChange={setValues} />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {tool ? "Save changes" : "List tool"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
