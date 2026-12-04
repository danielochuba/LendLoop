import { useSyncExternalStore } from "react";
import { localIsoDate } from "@/lib/dates";

const CHECK_EVERY_MS = 60_000;

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, CHECK_EVERY_MS);
  return () => clearInterval(timer);
}

/** Local date, or null while prerendering; queries can't read the clock, so screens pass it in. */
export function useToday(): string | null {
  return useSyncExternalStore(subscribe, localIsoDate, () => null);
}
