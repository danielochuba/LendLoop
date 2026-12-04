import { useSyncExternalStore } from "react";
import { localIsoDate } from "@/lib/dates";

const CHECK_EVERY_MS = 60_000;

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, CHECK_EVERY_MS);
  return () => clearInterval(timer);
}

/**
 * The user's local date, or null while prerendering on the server (the
 * clock is only read in the browser). Re-checked every minute so it
 * rolls over at midnight. Convex queries must not read the clock, so
 * screens pass this in as `today`.
 */
export function useToday(): string | null {
  return useSyncExternalStore(subscribe, localIsoDate, () => null);
}
