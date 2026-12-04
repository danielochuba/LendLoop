const formatter = new Intl.RelativeTimeFormat("en-GB", { numeric: "auto" });

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

/** "just now", "3 minutes ago", "yesterday", "5 days ago". */
export function formatRelative(ms: number, now: number): string {
  const elapsed = now - ms;
  for (const [unit, size] of UNITS) {
    if (elapsed >= size) {
      return formatter.format(-Math.floor(elapsed / size), unit);
    }
  }
  // Under a minute, or slightly ahead because of clock skew.
  return "just now";
}
