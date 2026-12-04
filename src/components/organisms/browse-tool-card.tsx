"use client";

import type { FunctionReturnType } from "convex/server";
import type { api } from "@convex/_generated/api";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { AvailabilityBadge } from "@/components/molecules/availability-badge";
import { ToolCard } from "@/components/molecules/tool-card";
import { RequestDialog } from "./request-dialog";

type BrowseTool = FunctionReturnType<typeof api.tools.queries.list>[number];

/**
 * A catalogue card with availability and the borrow action. Own tools
 * and tools already requested get no request button (the server also
 * rejects both).
 */
export function BrowseToolCard({
  tool,
  today,
}: {
  tool: BrowseTool;
  today: string;
}) {
  const { availability } = tool;

  const action = tool.isMine ? null : availability.requestedByMe ? (
    <Button variant="outline" disabled>
      Requested
    </Button>
  ) : (
    <RequestDialog
      tool={{ _id: tool._id, name: tool.name, booked: availability.booked }}
      today={today}
      trigger={<Button>Request to borrow</Button>}
    />
  );

  return (
    <ToolCard
      {...tool}
      badges={
        <>
          {tool.isMine && <Badge variant="outline">Your listing</Badge>}
          <AvailabilityBadge
            status={availability.status}
            booked={availability.booked}
          />
        </>
      }
      actions={action}
    />
  );
}
