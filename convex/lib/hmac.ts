import { SIGNATURE } from "../shared/automation";

/**
 * HMAC-SHA256 request signing with Web Crypto (works in the Convex
 * runtime, no Node needed). The signed message is `${timestamp}.${body}`,
 * so a captured signature can't be replayed with another body or, once
 * outside the tolerance window, at a later time.
 */
const encoder = new TextEncoder();

function importKey(secret: string, usage: "sign" | "verify") {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    [usage],
  );
}

const toHex = (bytes: ArrayBuffer) =>
  Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");

function fromHex(hex: string): Uint8Array | null {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) return null;
  return Uint8Array.from(hex.match(/../g)!, (pair) => parseInt(pair, 16));
}

export async function sign(secret: string, timestamp: string, body: string) {
  const key = await importKey(secret, "sign");
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${timestamp}.${body}`),
  );
  return `${SIGNATURE.PREFIX}${toHex(mac)}`;
}

/** Headers for an outgoing signed request. */
export async function signedHeaders(
  secret: string,
  body: string,
  nowMs: number,
) {
  const timestamp = String(Math.floor(nowMs / 1000));
  return {
    "Content-Type": "application/json",
    [SIGNATURE.TIMESTAMP_HEADER]: timestamp,
    [SIGNATURE.SIGNATURE_HEADER]: await sign(secret, timestamp, body),
  };
}

export type VerifyResult =
  { ok: true } | { ok: false; reason: "missing" | "stale" | "invalid" };

/**
 * Checks presence, freshness, then the MAC itself. `crypto.subtle.verify`
 * compares in constant time, so timing reveals nothing about the secret.
 */
export async function verify(
  secret: string,
  headers: { timestamp: string | null; signature: string | null },
  body: string,
  nowMs: number,
): Promise<VerifyResult> {
  const { timestamp, signature } = headers;
  if (!timestamp || !signature) return { ok: false, reason: "missing" };

  const seconds = Number(timestamp);
  if (!/^\d+$/.test(timestamp) || !Number.isSafeInteger(seconds)) {
    return { ok: false, reason: "invalid" };
  }
  if (Math.abs(nowMs / 1000 - seconds) > SIGNATURE.TOLERANCE_SECONDS) {
    return { ok: false, reason: "stale" };
  }

  if (!signature.startsWith(SIGNATURE.PREFIX))
    return { ok: false, reason: "invalid" };
  const mac = fromHex(signature.slice(SIGNATURE.PREFIX.length));
  if (!mac) return { ok: false, reason: "invalid" };

  const key = await importKey(secret, "verify");
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    mac as Uint8Array<ArrayBuffer>,
    encoder.encode(`${timestamp}.${body}`),
  );
  return valid ? { ok: true } : { ok: false, reason: "invalid" };
}
