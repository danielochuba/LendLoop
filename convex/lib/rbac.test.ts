import { describe, expect, it } from "vitest";
import type { Id } from "../_generated/dataModel";
import { IDENTITIES, setupTest } from "../test.setup";
import { requireViewer, upsertViewer } from "./auth";
import { requireAdmin } from "./functions";
import { assertOwner, assertOwnerOrAdmin } from "./guards";

// Exercises the RBAC building blocks directly inside a real (in-memory)
// Convex transaction, using identities shaped like Clerk session tokens.

describe("viewer resolution", () => {
  it("queries refuse signed-in callers who have no profile yet", async () => {
    const t = setupTest().withIdentity(IDENTITIES.alice);
    await expect(t.run((ctx) => requireViewer(ctx))).rejects.toMatchObject({
      data: { code: "NOT_REGISTERED" },
    });
  });

  it("mutations create the profile on first use", async () => {
    const t = setupTest().withIdentity(IDENTITIES.alice);
    const viewer = await t.run((ctx) => upsertViewer(ctx));
    expect(viewer).toMatchObject({ role: "user", user: { name: "Alice" } });
  });
});

describe("requireAdmin", () => {
  it("allows the admin role claim", async () => {
    const t = setupTest().withIdentity(IDENTITIES.admin);
    const viewer = await t.run((ctx) => upsertViewer(ctx));
    expect(requireAdmin(viewer).role).toBe("admin");
  });

  it("forbids everyone else", async () => {
    const t = setupTest().withIdentity(IDENTITIES.alice);
    const viewer = await t.run((ctx) => upsertViewer(ctx));
    expect(() => requireAdmin(viewer)).toThrow(
      expect.objectContaining({
        data: expect.objectContaining({ code: "FORBIDDEN" }),
      }),
    );
  });
});

describe("ownership guards", () => {
  async function viewers() {
    const t = setupTest();
    const alice = await t
      .withIdentity(IDENTITIES.alice)
      .run((ctx) => upsertViewer(ctx));
    const bob = await t
      .withIdentity(IDENTITIES.bob)
      .run((ctx) => upsertViewer(ctx));
    const admin = await t
      .withIdentity(IDENTITIES.admin)
      .run((ctx) => upsertViewer(ctx));
    return { alice, bob, admin };
  }

  it("assertOwner allows only the owner, with no admin override", async () => {
    const { alice, bob, admin } = await viewers();
    const owner: Id<"users"> = alice.user._id;
    expect(() => assertOwner(alice, owner)).not.toThrow();
    expect(() => assertOwner(bob, owner)).toThrow();
    expect(() => assertOwner(admin, owner)).toThrow();
  });

  it("assertOwnerOrAdmin also lets an admin through", async () => {
    const { alice, bob, admin } = await viewers();
    const owner = alice.user._id;
    expect(() => assertOwnerOrAdmin(alice, owner)).not.toThrow();
    expect(() => assertOwnerOrAdmin(admin, owner)).not.toThrow();
    expect(() => assertOwnerOrAdmin(bob, owner)).toThrow();
  });
});
