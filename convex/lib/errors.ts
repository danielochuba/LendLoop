import { ConvexError } from "convex/values";
import type { AppErrorData, ErrorCode } from "../shared/errors";

/** Throws a typed, client-visible error. Mutations roll back automatically. */
export function fail(code: ErrorCode, message: string): never {
  throw new ConvexError<AppErrorData>({ code, message });
}
