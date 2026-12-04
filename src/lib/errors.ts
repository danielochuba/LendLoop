import type { AppErrorData } from "@convex/shared/errors";
import { ConvexError } from "convex/values";

const FALLBACK = "Something went wrong. Please try again.";

/** Shows our typed ConvexError messages; anything unexpected gets a generic one. */
export function toUserMessage(error: unknown): string {
  if (error instanceof ConvexError) {
    const data = error.data as Partial<AppErrorData> | undefined;
    if (typeof data?.message === "string") return data.message;
  }
  return FALLBACK;
}
