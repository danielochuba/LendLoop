"use client";

import { Show, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { Suspense } from "react";
import { buttonVariants } from "@/components/atoms/button";
import { Container } from "@/components/atoms/container";
import { BrandLink } from "@/components/molecules/layout/brand-link";
import { ROUTES } from "@/config/routes";
import { AppNav } from "./app-nav";
import { UserBadge } from "@/components/organisms/auth/user-badge";

export function SiteHeader({ showNav = false }: { showNav?: boolean }) {
  return (
    <header className="bg-inverse text-inverse-foreground">
      <Container className="flex h-16 items-center gap-8">
        <BrandLink />
        {showNav && (
          <Show when="signed-in">
            {/* Active-link state reads the URL, so it streams in (instant navigations). */}
            <Suspense fallback={null}>
              <AppNav />
            </Suspense>
          </Show>
        )}
        <div className="ml-auto flex items-center gap-3">
          <Show when="signed-out">
            <Link
              href={ROUTES.AUTH.LOGIN}
              className={buttonVariants({
                variant: "inverse-outline",
                size: "lg",
              })}
            >
              Sign in
            </Link>
          </Show>
          <Show when="signed-in">
            <UserBadge />
            <UserButton />
          </Show>
        </div>
      </Container>
    </header>
  );
}
