import { SignIn, SignUp } from "@clerk/nextjs";
import { Suspense } from "react";
import { Skeleton } from "@/components/atoms/skeleton";
import { ROUTES } from "@/config/routes";

/**
 * Clerk's sign-in / sign-up UI, mounted on our own routes.
 * Clerk reads the URL, so it streams in behind Suspense while the
 * rest of the page is prerendered (Next.js instant navigations).
 */
export function AuthPanel({ mode }: { mode: "login" | "register" }) {
  return (
    <Suspense fallback={<Skeleton className="h-[28rem] w-full max-w-sm" />}>
      {mode === "login" ? (
        <SignIn
          routing="path"
          path={ROUTES.AUTH.LOGIN}
          signUpUrl={ROUTES.AUTH.REGISTER}
        />
      ) : (
        <SignUp
          routing="path"
          path={ROUTES.AUTH.REGISTER}
          signInUrl={ROUTES.AUTH.LOGIN}
        />
      )}
    </Suspense>
  );
}
