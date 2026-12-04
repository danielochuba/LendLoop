"use client";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { addDays } from "@convex/shared/dates";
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
  DateRangeFields,
  type DateRangeValues,
} from "@/components/molecules/date-range-fields";
import { LoanMessageField } from "@/components/molecules/loan-message-field";
import { useRunMutation } from "@/hooks/use-run-mutation";
import { formatDateRange } from "@/lib/dates";

type Props = {
  trigger: React.ReactElement;
  tool: { _id: Id<"tools">; name: string; booked: DateRangeValues[] };
  today: string;
};

/** Ask to borrow a tool. Dates and overlaps are re-checked on the server. */
export function RequestDialog({ trigger, tool, today }: Props) {
  const initial = { startDate: today, endDate: addDays(today, 2) };
  const [open, setOpen] = useState(false);
  const [dates, setDates] = useState<DateRangeValues>(initial);
  const [message, setMessage] = useState("");
  const request = useRunMutation(api.loans.mutations.request);

  const onOpenChange = (next: boolean) => {
    if (next) {
      setDates(initial);
      setMessage("");
    }
    setOpen(next);
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const outcome = await request.run(
      { toolId: tool._id, ...dates, message: message || undefined },
      "Request sent. The owner will be notified.",
    );
    if (outcome.ok) setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} className="grid gap-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-light">
              Borrow {tool.name}
            </DialogTitle>
            <DialogDescription>
              {tool.booked.length > 0
                ? `Already booked: ${tool.booked.map((b) => formatDateRange(b.startDate, b.endDate)).join(", ")}.`
                : "Pick the days you need it. The owner approves or declines."}
            </DialogDescription>
          </DialogHeader>
          <DateRangeFields values={dates} onChange={setDates} today={today} />
          <LoanMessageField value={message} onChange={setMessage} />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={request.pending}>
              Send request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
