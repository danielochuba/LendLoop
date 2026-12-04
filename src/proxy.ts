import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  ADMIN_ROUTES,
  DEFAULT_SIGNED_IN_ROUTE,
  PUBLIC_ROUTES,
  ROUTES,
} from "@/config/routes";

/**
 * Route-level access control. This is a UX layer (redirects before render);
 * the real authorization is enforced again inside every Convex function.
 */
const withSubPaths = (route: string) =>
  route === "/" ? route : `${route}(.*)`;

const isPublicRoute = createRouteMatcher(PUBLIC_ROUTES.map(withSubPaths));
const isAdminRoute = createRouteMatcher(ADMIN_ROUTES.map(withSubPaths));

export default clerkMiddleware(
  async (auth, request) => {
    if (isPublicRoute(request)) return;

    const { userId, sessionClaims, redirectToSignIn } = await auth();
    if (!userId) return redirectToSignIn({ returnBackUrl: request.url });

    if (isAdminRoute(request) && sessionClaims?.role !== "admin") {
      return NextResponse.redirect(
        new URL(DEFAULT_SIGNED_IN_ROUTE, request.url),
      );
    }
  },
  {
    // The proxy cannot see <ClerkProvider> props, so pass our own auth pages here
    // (from ROUTES, not env vars) to keep sign-in on /auth/login.
    signInUrl: ROUTES.AUTH.LOGIN,
    signUpUrl: ROUTES.AUTH.REGISTER,
  },
);

export const config = {
  // Must be a static literal (Next.js analyses it at build time).
  matcher: [
    // Skip Next.js internals and static files.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
