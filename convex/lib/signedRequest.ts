import { env } from "../_generated/server";
import { SIGNATURE } from "../shared/automation";
import { verify } from "./hmac";

export type JsonObject = Record<string, unknown>;

export function json(status: number, data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export const badRequest = (error: string) => json(400, { error });

type SignedBody =
  { ok: true; body: JsonObject } | { ok: false; response: Response };

/**
 * Gate for every n8n → Convex endpoint. The HMAC is checked over the raw
 * bytes before the body is parsed or touched. Failures get a generic 401
 * (the reason is logged, not returned, so probes learn nothing).
 */
export async function readSignedJson(request: Request): Promise<SignedBody> {
  const fail = (status: number, error: string): SignedBody => ({
    ok: false,
    response: json(status, { error }),
  });

  const secret = env.LENDLOOP_INBOUND_SECRET;
  if (!secret) return fail(503, "Automation is not configured.");

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > SIGNATURE.MAX_BODY_BYTES) return fail(413, "Body too large.");
  const raw = await request.text();
  if (raw.length > SIGNATURE.MAX_BODY_BYTES)
    return fail(413, "Body too large.");

  const result = await verify(
    secret,
    {
      timestamp: request.headers.get(SIGNATURE.TIMESTAMP_HEADER),
      signature: request.headers.get(SIGNATURE.SIGNATURE_HEADER),
    },
    raw,
    Date.now(),
  );
  if (!result.ok) {
    console.warn(`Rejected n8n request: ${result.reason} signature`);
    return fail(401, "Invalid signature.");
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "Body must be JSON.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return fail(400, "Body must be a JSON object.");
  }
  return { ok: true, body: body as JsonObject };
}

/** A trimmed, length-capped non-empty string field, else undefined. */
export function readString(
  body: JsonObject,
  key: string,
  max = 500,
): string | undefined {
  const value = body[key];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
}

/** A string field restricted to known values, else undefined. */
export function readEnum<T extends string>(
  body: JsonObject,
  key: string,
  allowed: readonly T[],
): T | undefined {
  const value = body[key];
  return allowed.find((option) => option === value);
}
