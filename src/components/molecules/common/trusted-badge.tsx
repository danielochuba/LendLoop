import { BadgeCheckIcon } from "lucide-react";
import { Badge } from "@/components/atoms/badge";

export function TrustedBadge() {
  return (
    <Badge variant="accent">
      <BadgeCheckIcon data-icon="inline-start" />
      Trusted Lender
    </Badge>
  );
}
