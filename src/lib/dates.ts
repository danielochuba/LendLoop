import { daysInclusive } from "@convex/shared/dates";

/** The user's local calendar date as YYYY-MM-DD (not UTC). */
export function localIsoDate(): string {
  const date = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const formatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** "4 Dec" from "2026-12-04". Dates are calendar days, so format in UTC. */
export function formatDay(isoDate: string): string {
  return formatter.format(new Date(`${isoDate}T00:00:00Z`));
}

const timestampFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** "4 Dec 2026, 14:05" in the user's timezone, for event times. */
export function formatTimestamp(ms: number): string {
  return timestampFormatter.format(ms);
}

/** "4 Dec – 6 Dec (3 days)" */
export function formatDateRange(startDate: string, endDate: string): string {
  const days = daysInclusive(startDate, endDate);
  const span =
    startDate === endDate
      ? formatDay(startDate)
      : `${formatDay(startDate)} – ${formatDay(endDate)}`;
  return `${span} (${days} ${days === 1 ? "day" : "days"})`;
}
