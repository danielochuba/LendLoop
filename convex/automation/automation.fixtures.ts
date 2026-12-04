import { vi } from "vitest";
import { signedHeaders, verify } from "../lib/hmac";
import { SIGNATURE } from "../shared/automation";

export const SECRETS = {
  outbound: "test-outbound-secret",
  inbound: "test-inbound-secret",
};
export const WEBHOOK_URL = "https://n8n.test/webhook/lendloop";

type EnvName =
  "N8N_NOTIFY_WEBHOOK_URL" | "N8N_WEBHOOK_SECRET" | "LENDLOOP_INBOUND_SECRET";

/** Sets deployment env vars for one test (env is process.env at runtime). */
export function setEnv(values: Partial<Record<EnvName, string>>) {
  Object.assign(process.env, values);
}

export function clearEnv() {
  delete process.env.N8N_NOTIFY_WEBHOOK_URL;
  delete process.env.N8N_WEBHOOK_SECRET;
  delete process.env.LENDLOOP_INBOUND_SECRET;
}

/** Convex → n8n delivery switched on, pointing at the stub below. */
export function configureOutbound() {
  setEnv({
    N8N_NOTIFY_WEBHOOK_URL: WEBHOOK_URL,
    N8N_WEBHOOK_SECRET: SECRETS.outbound,
  });
}

/** Stub n8n: checks each delivery's signature and answers with `status`. */
export function stubN8n(status = 202) {
  const deliveries: { body: string; valid: boolean }[] = [];
  const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
    const body = String(init.body);
    const headers = new Headers(init.headers);
    const check = await verify(
      SECRETS.outbound,
      {
        timestamp: headers.get(SIGNATURE.TIMESTAMP_HEADER),
        signature: headers.get(SIGNATURE.SIGNATURE_HEADER),
      },
      body,
      Date.now(),
    );
    deliveries.push({ body, valid: check.ok });
    return new Response(null, { status });
  });
  vi.stubGlobal("fetch", fetchMock);
  return { deliveries, fetchMock };
}

type Fetcher = {
  fetch: (path: string, init?: RequestInit) => Promise<Response>;
};

/** POSTs a JSON body signed the way n8n signs it. */
export async function signedPost(
  t: Fetcher,
  path: string,
  body: unknown,
  { secret = SECRETS.inbound, nowMs = Date.now() } = {},
) {
  const raw = JSON.stringify(body);
  return t.fetch(path, {
    method: "POST",
    headers: await signedHeaders(secret, raw, nowMs),
    body: raw,
  });
}
