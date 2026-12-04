/**
 * Calendar dates as ISO strings ("2026-12-04"). Loans are day-based, so we
 * avoid timestamps and timezone maths; ISO dates also sort as strings.
 */
const DAY_MS = 86_400_000;

function parse(isoDate: string): number {
  return Date.parse(`${isoDate}T00:00:00Z`);
}

export function toIsoDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** True only for real calendar dates in YYYY-MM-DD form. */
export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = parse(value);
  return !Number.isNaN(ms) && toIsoDate(ms) === value;
}

export function addDays(isoDate: string, days: number): string {
  return toIsoDate(parse(isoDate) + days * DAY_MS);
}

/** Days covered by a range, counting both ends (same day = 1). */
export function daysInclusive(startDate: string, endDate: string): number {
  return Math.round((parse(endDate) - parse(startDate)) / DAY_MS) + 1;
}

/** Whole days from `from` to `to` (negative if `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  return Math.round((parse(to) - parse(from)) / DAY_MS);
}

type DateRange = { startDate: string; endDate: string };

export function rangesOverlap(a: DateRange, b: DateRange): boolean {
  return a.startDate <= b.endDate && b.startDate <= a.endDate;
}
