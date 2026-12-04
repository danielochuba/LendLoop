import { SITE } from "@/config/site";
import { cn } from "@/lib/utils";

/** Two linked rings (a loop) plus the wordmark. Inherits text colour. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-8">
        <circle
          cx="12"
          cy="16"
          r="7"
          fill="none"
          strokeWidth="3"
          className="stroke-accent"
        />
        <circle
          cx="20"
          cy="16"
          r="7"
          fill="none"
          strokeWidth="3"
          className="stroke-current"
        />
      </svg>
      <span className="font-heading text-2xl font-normal tracking-tight">
        {SITE.name}
      </span>
    </span>
  );
}
