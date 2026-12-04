"use client";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Button } from "@/components/atoms/button";
import { useRunMutation } from "@/hooks/use-run-mutation";

/** Re-queues a failed or skipped notification (admin-only, audited). */
export function RetryNotificationButton({
  eventId,
}: {
  eventId: Id<"automationEvents">;
}) {
  const retry = useRunMutation(api.admin.notifications.retry);

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={retry.pending}
      onClick={() => retry.run({ eventId }, "Notification queued again.")}
    >
      Retry
    </Button>
  );
}
