import { BadgeCheckIcon } from "lucide-react";
import { Badge } from "@/components/atoms/badge";

/** Shown next to lenders an admin has marked as trusted. */
export function TrustedBadge() {
  return (
    <Badge variant="accent">
      <BadgeCheckIcon data-icon="inline-start" />
      Trusted Lender
    </Badge>
  );
}
