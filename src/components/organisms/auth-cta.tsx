"use client";

import { Show } from "@clerk/nextjs";
import Link from "next/link";
import { buttonVariants } from "@/components/atoms/button";
import { DEFAULT_SIGNED_IN_ROUTE, ROUTES } from "@/config/routes";

/** Primary call to action on public pages, aware of the sign-in state. */
export function AuthCta() {
  const className = buttonVariants({ variant: "secondary", size: "lg" });

  return (
    <>
      <Show when="signed-out">
        <Link href={ROUTES.AUTH.LOGIN} className={className}>
          Sign in to lend or borrow
        </Link>
      </Show>
      <Show when="signed-in">
        <Link href={DEFAULT_SIGNED_IN_ROUTE} className={className}>
          Go to tools
        </Link>
      </Show>
    </>
  );
}
