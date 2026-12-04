/**
 * Tool domain: the single source for categories, conditions, their labels
 * and input limits. Convex validators and the UI both derive from these.
 */

export const TOOL_CATEGORIES = [
  "power_tools",
  "hand_tools",
  "garden",
  "kitchen",
  "camping",
  "cleaning",
  "other",
] as const;
export type ToolCategory = (typeof TOOL_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ToolCategory, string> = {
  power_tools: "Power tools",
  hand_tools: "Hand tools",
  garden: "Garden",
  kitchen: "Kitchen",
  camping: "Camping",
  cleaning: "Cleaning",
  other: "Other",
};

export const TOOL_CONDITIONS = ["new", "good", "fair", "worn"] as const;
export type ToolCondition = (typeof TOOL_CONDITIONS)[number];

export const CONDITION_LABELS: Record<ToolCondition, string> = {
  new: "Like new",
  good: "Good",
  fair: "Fair",
  worn: "Well used",
};

export const TOOL_LIMITS = {
  NAME_MAX: 60,
  DESCRIPTION_MAX: 280,
} as const;

export function isToolCategory(value: unknown): value is ToolCategory {
  return TOOL_CATEGORIES.includes(value as ToolCategory);
}
