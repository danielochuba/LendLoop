import { defineApp } from "convex/server";
import { v } from "convex/values";

/** Optional deployment env vars; without them automation is "skipped". */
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
