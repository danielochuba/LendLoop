import { describe, expect, it } from "vitest";
import { APP_NAV } from "@/config/navigation";
import {
  ADMIN_ROUTES,
  DEFAULT_SIGNED_IN_ROUTE,
  PUBLIC_ROUTES,
  ROUTES,
} from "@/config/routes";

function flatten(node: unknown): string[] {
  if (typeof node === "string") return [node];
  return Object.values(node as Record<string, unknown>).flatMap(flatten);
}

const ALL_ROUTES = flatten(ROUTES);

describe("ROUTES (single source of truth)", () => {
  it("are absolute, unique paths", () => {
    for (const route of ALL_ROUTES) expect(route).toMatch(/^\/[a-z/-]*$/);
    expect(new Set(ALL_ROUTES).size).toBe(ALL_ROUTES.length);
  });

  it("uses the agreed auth paths", () => {
    expect(ROUTES.AUTH.LOGIN).toBe("/auth/login");
    expect(ROUTES.AUTH.REGISTER).toBe("/auth/register");
  });

  it("every nav item points at a declared route", () => {
    for (const item of APP_NAV) expect(ALL_ROUTES).toContain(item.href);
  });

  it("admin routes are never public, and admin nav items are flagged", () => {
    for (const route of ADMIN_ROUTES)
      expect(PUBLIC_ROUTES).not.toContain(route);
    const adminItems = APP_NAV.filter((item) =>
      ADMIN_ROUTES.includes(item.href),
    );
    expect(adminItems.every((item) => item.adminOnly)).toBe(true);
  });

  it("signed-in users land on a protected route", () => {
    expect(PUBLIC_ROUTES).not.toContain(DEFAULT_SIGNED_IN_ROUTE);
  });
});
