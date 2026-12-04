import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internalMutation } from "./_generated/server";
import { enqueueNotification } from "./automation/enqueue";
import { addDays, toIsoDate } from "./shared/dates";
import type { ToolCategory, ToolCondition } from "./shared/tools";

/**
 * Demo data for a fresh deployment: three neighbours (who can't sign in),
 * their tools, and loans in every interesting state, including one
 * overdue loan for the reminder workflow and one pending request that
 * goes through the notification outbox.
 *
 *   pnpm convex run seed:run
 *
 * Internal: callable only from the CLI or dashboard, never from clients.
 */
const PEOPLE = [
  { key: "priya", name: "Priya Shah", isTrustedLender: true },
  { key: "tom", name: "Tom Okafor", isTrustedLender: false },
  { key: "lena", name: "Lena Fischer", isTrustedLender: false },
] as const;
type Person = (typeof PEOPLE)[number]["key"];

const TOOLS: [Person, string, ToolCategory, ToolCondition, string][] = [
  [
    "priya",
    "Extension ladder",
    "other",
    "good",
    "3.8m aluminium, folds to 1.9m.",
  ],
  [
    "priya",
    "Hedge trimmer",
    "garden",
    "fair",
    "Corded, 60cm blade. Bring an extension lead.",
  ],
  [
    "tom",
    "Two-person tent",
    "camping",
    "new",
    "Pitched once. Includes footprint.",
  ],
  [
    "tom",
    "Carpet cleaner",
    "cleaning",
    "good",
    "Upright, with upholstery tool.",
  ],
  [
    "lena",
    "Stand mixer",
    "kitchen",
    "good",
    "5L bowl, whisk, paddle and dough hook.",
  ],
  [
    "lena",
    "Circular saw",
    "power_tools",
    "fair",
    "185mm blade. Goggles included.",
  ],
];

export const run = internalMutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_tokenIdentifier", (q) =>
        q.eq("tokenIdentifier", "seed|priya"),
      )
      .unique();
    if (existing) return "Already seeded; nothing to do.";

    const users = {} as Record<Person, Id<"users">>;
    for (const { key, name, isTrustedLender } of PEOPLE) {
      users[key] = await ctx.db.insert("users", {
        tokenIdentifier: `seed|${key}`,
        name,
        email: `${key}@example.com`,
        isTrustedLender,
      });
    }

    const tools: Id<"tools">[] = [];
    for (const [owner, name, category, condition, description] of TOOLS) {
      tools.push(
        await ctx.db.insert("tools", {
          ownerId: users[owner],
          name,
          category,
          condition,
          description,
        }),
      );
    }

    const today = toIsoDate(Date.now());
    const now = Date.now();
    const loan = (
      tool: number,
      borrower: Person,
      from: number,
      to: number,
    ) => ({
      toolId: tools[tool],
      ownerId: users[TOOLS[tool][0]],
      borrowerId: users[borrower],
      startDate: addDays(today, from),
      endDate: addDays(today, to),
    });

    // Tom has had Priya's ladder since last week; it was due back 2 days ago.
    await ctx.db.insert("loans", {
      ...loan(0, "tom", -7, -2),
      status: "approved",
      decidedAt: now,
    });
    // Priya returned Lena's mixer.
    await ctx.db.insert("loans", {
      ...loan(4, "priya", -14, -10),
      status: "returned",
      decidedAt: now,
      returnedAt: now,
    });
    // Lena wants Tom's tent next weekend: a fresh request, so Tom is notified.
    const requestId = await ctx.db.insert("loans", {
      ...loan(2, "lena", 5, 7),
      message: "For a weekend in the Peak District.",
      status: "pending",
    });
    await enqueueNotification(ctx, requestId, "pending");

    return `Seeded ${PEOPLE.length} neighbours, ${TOOLS.length} tools and 3 loans.`;
  },
});
