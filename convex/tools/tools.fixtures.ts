import { api } from "../_generated/api";
import { toIsoDate } from "../shared/dates";
import { IDENTITIES, setupTest } from "../test.setup";

/** The UTC calendar date the tests run on. */
export const TODAY = toIsoDate(Date.now());

export const DRILL = {
  name: "Cordless drill",
  category: "power_tools",
  condition: "good",
  description: "18V with two batteries.",
} as const;

/** Alice, Bob and an admin, all registered; Alice owns one drill. */
export async function withAliceTool() {
  const t = setupTest();
  const alice = t.withIdentity(IDENTITIES.alice);
  const bob = t.withIdentity(IDENTITIES.bob);
  const admin = t.withIdentity(IDENTITIES.admin);
  for (const who of [alice, bob, admin]) {
    await who.mutation(api.users.mutations.ensureCurrent, {});
  }
  const toolId = await alice.mutation(api.tools.mutations.create, DRILL);
  return { t, alice, bob, admin, toolId };
}
