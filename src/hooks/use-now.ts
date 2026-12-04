import { useSyncExternalStore } from "react";

const MINUTE_MS = 60_000;

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, MINUTE_MS / 2);
  return () => clearInterval(timer);
}

/** Rounded to the minute, so the snapshot is stable between ticks. */
const currentMinute = () => Math.floor(Date.now() / MINUTE_MS) * MINUTE_MS;

/** The current minute, or null while prerendering (clock read only in the browser). */
export function useNow(): number | null {
  return useSyncExternalStore(subscribe, currentMinute, () => null);
}
