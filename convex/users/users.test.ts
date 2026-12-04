import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import { IDENTITIES, setupTest } from "../test.setup";

describe("users.mutations.ensureCurrent", () => {
  it("rejects callers who are not signed in", async () => {
    const t = setupTest();
    await expect(
      t.mutation(api.users.mutations.ensureCurrent, {}),
    ).rejects.toMatchObject({ data: { code: "UNAUTHENTICATED" } });
  });

  it("creates exactly one profile from the token, even when called twice", async () => {
    const t = setupTest();
    const alice = t.withIdentity(IDENTITIES.alice);

    const first = await alice.mutation(api.users.mutations.ensureCurrent, {});
    const second = await alice.mutation(api.users.mutations.ensureCurrent, {});

    expect(second).toBe(first);
    const users = await t.run((ctx) => ctx.db.query("users").collect());
    expect(users).toHaveLength(1);
    expect(users[0]).toMatchObject({
      tokenIdentifier: "clerk|alice",
      name: "Alice",
      email: "alice@example.com",
      isTrustedLender: false,
    });
  });

  it("refreshes the profile when the name changes in Clerk", async () => {
    const t = setupTest();
    await t
      .withIdentity(IDENTITIES.alice)
      .mutation(api.users.mutations.ensureCurrent, {});
    await t
      .withIdentity({ ...IDENTITIES.alice, name: "Alice Smith" })
      .mutation(api.users.mutations.ensureCurrent, {});

    const users = await t.run((ctx) => ctx.db.query("users").collect());
    expect(users.map((u) => u.name)).toEqual(["Alice Smith"]);
  });

  it("does not accept client-supplied fields such as trust status", async () => {
    const t = setupTest();
    const forged = { isTrustedLender: true } as unknown as Record<
      string,
      never
    >;
    await expect(
      t
        .withIdentity(IDENTITIES.alice)
        .mutation(api.users.mutations.ensureCurrent, forged),
    ).rejects.toThrow(/Validator error/);
  });
});

describe("users.queries.me", () => {
  it("returns null when signed out or not yet registered", async () => {
    const t = setupTest();
    expect(await t.query(api.users.queries.me, {})).toBeNull();
    expect(
      await t.withIdentity(IDENTITIES.alice).query(api.users.queries.me, {}),
    ).toBeNull();
  });

  it("returns only the caller's safe fields, with the role from the token", async () => {
    const t = setupTest();
    const admin = t.withIdentity(IDENTITIES.admin);
    await admin.mutation(api.users.mutations.ensureCurrent, {});

    const me = await admin.query(api.users.queries.me, {});
    expect(me).toMatchObject({
      name: "Ada Admin",
      role: "admin",
      isTrustedLender: false,
    });
    expect(me).not.toHaveProperty("email");
    expect(me).not.toHaveProperty("tokenIdentifier");
  });

  it("treats any role claim other than exactly 'admin' as a plain user", async () => {
    const t = setupTest();
    const sneaky = t.withIdentity({ ...IDENTITIES.bob, role: "Admin " });
    await sneaky.mutation(api.users.mutations.ensureCurrent, {});
    expect(await sneaky.query(api.users.queries.me, {})).toMatchObject({
      role: "user",
    });
  });
});
