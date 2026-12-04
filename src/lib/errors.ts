import type { AppErrorData } from "@convex/shared/errors";
import { ConvexError } from "convex/values";

const FALLBACK = "Something went wrong. Please try again.";

/**
 * Turns any thrown error into text that is safe to show a user.
 * Only our own typed ConvexError messages are shown verbatim; anything
 * unexpected (bugs, network) gets a generic message instead of internals.
 */
export function toUserMessage(error: unknown): string {
  if (error instanceof ConvexError) {
    const data = error.data as Partial<AppErrorData> | undefined;
    if (typeof data?.message === "string") return data.message;
  }
  return FALLBACK;
}
