"use client";

import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Button } from "@/components/atoms/button";
import { useRunMutation } from "@/hooks/use-run-mutation";

type Props = { userId: Id<"users">; name: string; trusted: boolean };

/** Grants or revokes the Trusted Lender badge (admin-only, audited). */
export function TrustToggle({ userId, name, trusted }: Props) {
  const setTrusted = useRunMutation(api.admin.mutations.setTrustedLender);

  return (
    <Button
      variant={trusted ? "outline" : "default"}
      size="sm"
      disabled={setTrusted.pending}
      onClick={() =>
        setTrusted.run(
          { userId, trusted: !trusted },
          trusted
            ? `${name} is no longer a Trusted Lender.`
            : `${name} is now a Trusted Lender.`,
        )
      }
    >
      {trusted ? "Remove trust" : "Mark trusted"}
    </Button>
  );
}
