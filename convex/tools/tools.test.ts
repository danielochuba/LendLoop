import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import { setupTest } from "../test.setup";
import { DRILL, withAliceTool } from "./tools.fixtures";

describe("tools: create", () => {
  it("requires sign-in", async () => {
    const t = setupTest();
    await expect(
      t.mutation(api.tools.mutations.create, DRILL),
    ).rejects.toMatchObject({ data: { code: "UNAUTHENTICATED" } });
  });

  it("trims input and rejects blank or oversized fields", async () => {
    const { alice } = await withAliceTool();
    for (const bad of [
      { ...DRILL, name: "   " },
      { ...DRILL, name: "x".repeat(61) },
      { ...DRILL, description: "x".repeat(281) },
    ]) {
      await expect(
        alice.mutation(api.tools.mutations.create, bad),
      ).rejects.toMatchObject({ data: { code: "INVALID" } });
    }
  });

  it("rejects categories outside the shared list", async () => {
    const { alice } = await withAliceTool();
    const forged = { ...DRILL, category: "weapons" } as unknown as typeof DRILL;
    await expect(
      alice.mutation(api.tools.mutations.create, forged),
    ).rejects.toThrow(/Validator error/);
  });
});

describe("tools: ownership (RBAC)", () => {
  it("only the owner can edit; other users and admins cannot", async () => {
    const { alice, bob, admin, toolId } = await withAliceTool();
    const edit = { toolId, ...DRILL, name: "Hammer drill" };
    for (const intruder of [bob, admin]) {
      await expect(
        intruder.mutation(api.tools.mutations.update, edit),
      ).rejects.toMatchObject({ data: { code: "FORBIDDEN" } });
    }
    await alice.mutation(api.tools.mutations.update, edit);
    const [mine] = await alice.query(api.tools.queries.mine, {});
    expect(mine.name).toBe("Hammer drill");
  });

  it("only the owner can delete via the user API, and deletes are soft", async () => {
    const { t, alice, bob, toolId } = await withAliceTool();
    await expect(
      bob.mutation(api.tools.mutations.remove, { toolId }),
    ).rejects.toMatchObject({ data: { code: "FORBIDDEN" } });

    await alice.mutation(api.tools.mutations.remove, { toolId });
    expect(await t.query(api.tools.queries.listPublic, {})).toEqual([]);
    const stored = await t.run((ctx) => ctx.db.get("tools", toolId));
    expect(stored?.deletedAt).toBeTypeOf("number");
    await expect(
      alice.mutation(api.tools.mutations.remove, { toolId }),
    ).rejects.toMatchObject({ data: { code: "NOT_FOUND" } });
  });
});
