import { defineApp } from "convex/server";
import { v } from "convex/values";

/**
 * Typed deployment env vars (read via `env` from ./_generated/server).
 * All optional: without them the app works and automation is "skipped".
 * Set with `pnpm convex env set NAME value`.
 */
const app = defineApp({
  env: {
    /** n8n webhook that receives loan notifications (Convex → n8n). */
    N8N_NOTIFY_WEBHOOK_URL: v.optional(v.string()),
    /** Signs Convex → n8n payloads. */
    N8N_WEBHOOK_SECRET: v.optional(v.string()),
    /** Verifies n8n → Convex requests. A separate secret per direction. */
    LENDLOOP_INBOUND_SECRET: v.optional(v.string()),
  },
});

export default app;
