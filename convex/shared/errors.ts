/** Codes in ConvexError data; the UI maps them to friendly messages. */
export const ERROR_CODES = [
  "UNAUTHENTICATED", // no valid session token
  "NOT_REGISTERED", // signed in, but the profile row does not exist yet
  "FORBIDDEN", // authenticated, but not allowed to do this
  "NOT_FOUND",
  "INVALID", // input passed type validation but breaks a business rule
  "CONFLICT", // valid request that clashes with current state
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export type AppErrorData = { code: ErrorCode; message: string };
