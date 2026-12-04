import { describe, expect, it } from "vitest";
import { SIGNATURE } from "../shared/automation";
import { sign, signedHeaders, verify } from "./hmac";

const SECRET = "s3cret";
const BODY = JSON.stringify({ loanId: "abc", status: "sent" });
const NOW = 1_800_000_000_000;

async function headersFor(body = BODY, secret = SECRET, nowMs = NOW) {
  const headers = await signedHeaders(secret, body, nowMs);
  return {
    timestamp: headers[SIGNATURE.TIMESTAMP_HEADER],
    signature: headers[SIGNATURE.SIGNATURE_HEADER],
  };
}

describe("hmac", () => {
  it("produces a stable sha256= hex signature over timestamp.body", async () => {
    const signature = await sign(SECRET, "1800000000", BODY);
    expect(signature).toMatch(/^sha256=[0-9a-f]{64}$/);
    expect(await sign(SECRET, "1800000000", BODY)).toBe(signature);
  });

  it("accepts a valid signature", async () => {
    const result = await verify(SECRET, await headersFor(), BODY, NOW);
    expect(result).toEqual({ ok: true });
  });

  it("rejects a tampered body, a wrong secret and a swapped timestamp", async () => {
    const headers = await headersFor();
    const tampered = BODY.replace("sent", "failed");
    expect(await verify(SECRET, headers, tampered, NOW)).toMatchObject({
      reason: "invalid",
    });
    expect(
      await verify(SECRET, await headersFor(BODY, "other"), BODY, NOW),
    ).toMatchObject({ reason: "invalid" });
    const shifted = { ...headers, timestamp: String(NOW / 1000 + 1) };
    expect(await verify(SECRET, shifted, BODY, NOW)).toMatchObject({
      reason: "invalid",
    });
  });

  it("rejects stale or future timestamps outside the replay window", async () => {
    const window = SIGNATURE.TOLERANCE_SECONDS * 1000;
    const old = await headersFor(BODY, SECRET, NOW - window - 1000);
    const future = await headersFor(BODY, SECRET, NOW + window + 1000);
    for (const headers of [old, future]) {
      expect(await verify(SECRET, headers, BODY, NOW)).toMatchObject({
        reason: "stale",
      });
    }
  });

  it("rejects missing or malformed headers", async () => {
    const { timestamp } = await headersFor();
    const cases = [
      { timestamp: null, signature: null },
      { timestamp, signature: "md5=abc" },
      { timestamp, signature: "sha256=not-hex" },
      { timestamp: "12.5", signature: "sha256=00" },
    ];
    for (const headers of cases) {
      expect((await verify(SECRET, headers, BODY, NOW)).ok).toBe(false);
    }
  });
});
