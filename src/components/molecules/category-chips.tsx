import {
  CATEGORY_LABELS,
  TOOL_CATEGORIES,
  type ToolCategory,
} from "@convex/shared/tools";
import { cn } from "@/lib/utils";

type CategoryChipsProps = {
  value?: ToolCategory;
  onChange: (next?: ToolCategory) => void;
};

/** Single-select category filter; "All" clears it. */
export function CategoryChips({ value, onChange }: CategoryChipsProps) {
  const options: Array<{ key?: ToolCategory; label: string }> = [
    { label: "All" },
    ...TOOL_CATEGORIES.map((key) => ({ key, label: CATEGORY_LABELS[key] })),
  ];

  return (
    <div
      role="group"
      aria-label="Filter by category"
      className="flex flex-wrap gap-2"
    >
      {options.map(({ key, label }) => {
        const selected = value === key;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(key)}
            className={cn(
              "rounded-sm border px-3 py-1.5 text-sm font-medium transition-colors",
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:border-primary hover:text-primary",
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
