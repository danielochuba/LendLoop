import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import { DRILL, TODAY, withAliceTool } from "./tools.fixtures";

describe("tools: queries and data minimisation", () => {
  it("the public list exposes only id, name and category", async () => {
    const { t } = await withAliceTool();
    const [tool] = await t.query(api.tools.queries.listPublic, {});
    expect(Object.keys(tool).sort()).toEqual(["_id", "category", "name"]);
  });

  it("the signed-in list adds owner name and trust, never email", async () => {
    const { alice, bob } = await withAliceTool();
    const [seenByBob] = await bob.query(api.tools.queries.list, {
      today: TODAY,
    });
    expect(seenByBob).toMatchObject({
      isMine: false,
      owner: { name: "Alice" },
    });
    expect(JSON.stringify(seenByBob)).not.toContain("alice@example.com");
    const [seenByAlice] = await alice.query(api.tools.queries.list, {
      today: TODAY,
    });
    expect(seenByAlice.isMine).toBe(true);
  });

  it("filters by category and shows each user only their own listings", async () => {
    const { alice, bob } = await withAliceTool();
    await bob.mutation(api.tools.mutations.create, {
      ...DRILL,
      name: "Tent",
      category: "camping",
    });
    const camping = await alice.query(api.tools.queries.list, {
      category: "camping",
      today: TODAY,
    });
    expect(camping.map((tool) => tool.name)).toEqual(["Tent"]);
    const bobs = await bob.query(api.tools.queries.mine, {});
    expect(bobs.map((tool) => tool.name)).toEqual(["Tent"]);
  });
});
