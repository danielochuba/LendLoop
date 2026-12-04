"use client";

import { api } from "@convex/_generated/api";
import {
  AUTOMATION_STATUSES,
  type AutomationStatus,
} from "@convex/shared/automation";
import { useQuery } from "convex/react";
import { useState } from "react";
import { Skeleton } from "@/components/atoms/skeleton";
import { AutomationConfig } from "@/components/molecules/automation-config";
import { AutomationEventTable } from "@/components/molecules/automation-event-table";
import { AutomationSummary } from "@/components/molecules/automation-summary";
import { EmptyState } from "@/components/molecules/empty-state";
import { useCurrentUser } from "@/hooks/use-current-user";
import { RetryNotificationButton } from "./retry-notification-button";

const RETRYABLE: readonly AutomationStatus[] = ["failed", "skipped"];

/**
 * Is automation wired up, and is it working? Failed deliveries and n8n
 * workflow errors land here with their error text, so nothing fails
 * silently; failed notifications can be retried.
 */
export function AutomationHealth() {
  const me = useCurrentUser();
  const health = useQuery(api.admin.automation.health, me ? {} : "skip");
  const [status, setStatus] = useState<AutomationStatus | undefined>();

  if (health === undefined) return <Skeleton className="h-96 w-full" />;

  const counts = Object.fromEntries(
    AUTOMATION_STATUSES.map((s) => [
      s,
      health.events.filter((event) => event.status === s).length,
    ]),
  ) as Record<AutomationStatus, number>;
  const shown = status
    ? health.events.filter((event) => event.status === status)
    : health.events;

  return (
    <div className="grid gap-4">
      <AutomationConfig {...health} />
      <AutomationSummary
        counts={counts}
        selected={status}
        onSelect={setStatus}
      />
      {shown.length === 0 ? (
        <EmptyState
          title="No automation events"
          description={
            status
              ? "Nothing with this status among the latest events."
              : "Notifications, reminders and workflow errors appear here."
          }
        />
      ) : (
        <AutomationEventTable
          events={shown}
          action={(event) =>
            health.notifyConfigured &&
            event.kind === "request_notification" &&
            RETRYABLE.includes(event.status) && (
              <RetryNotificationButton eventId={event._id} />
            )
          }
        />
      )}
    </div>
  );
}
