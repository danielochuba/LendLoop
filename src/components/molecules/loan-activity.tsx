import { cn } from "cn";
import {
  type ActivityTone,
  describeActivity,
  type LoanActivityItem,
  type LoanParty,
} from "@/lib/activity";

const DOT: Record<ActivityTone, string> = {
  pending: "bg-warning animate-pulse",
  done: "bg-success",
  problem: "bg-destructive",
};

type Props = {
  items: LoanActivityItem[];
  viewer: LoanParty;
  /** Current time from the caller; null while prerendering. */
  now: number | null;
};

/** What the automation did for this loan, newest first. */
export function LoanActivity({ items, viewer, now }: Props) {
  if (items.length === 0 || now === null) return null;

  return (
    <ul
      aria-label="Notification activity"
      className="mt-2 grid gap-1 border-t border-border pt-2 text-xs text-muted-foreground"
    >
      {items.map((item) => {
        const { text, tone } = describeActivity(item, viewer, now);
        return (
          <li
            key={`${item.kind}-${item.loanStatus}-${item.updatedAt}`}
            className="flex items-center gap-2"
          >
            <span
              aria-hidden
              className={cn("size-1.5 shrink-0 rounded-full", DOT[tone])}
            />
            <span className={cn(tone === "problem" && "text-destructive")}>
              {text}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
