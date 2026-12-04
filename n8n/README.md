# LendLoop automation (n8n)

Three workflows talk to Convex over HMAC-signed HTTP in both directions.

| Workflow               | Trigger                                                          | What it does                                                                                                                                                                       |
| ---------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Loan notifications** | Webhook `POST /webhook/lendloop-notify` (from the Convex outbox) | Verifies the signature (`401` if bad), answers `202`, writes the message to the mock log (and Discord if set), then reports `sent` to Convex `/n8n/notification-status`.           |
| **Overdue reminders**  | Daily at 09:00 (`GENERIC_TIMEZONE`), or run manually             | Fetches overdue loans from `/n8n/overdue-loans`, reminds each borrower, reports each reminder to `/n8n/reminder-status`. Re-running the same day skips borrowers already reminded. |
| **Error handler**      | Any failure in the two above                                     | Logs it, alerts Discord (if set) and records it in Convex `/n8n/workflow-error` for the admin panel.                                                                               |

Every HTTP call to Convex retries 3 times (2 s apart). Convex's write-backs are idempotent, so a retry or a re-run never creates a duplicate.

## Stack

`docker-compose.yml` runs six containers. Only `/webhook/*` is reachable from the internet. The n8n editor is bound to `127.0.0.1:5678`.

```
Convex ──HTTPS──▶ cloudflared (quick tunnel) ──▶ caddy: /webhook/* only ──▶ n8n ◀── postgres
                                                                              │
                                                       runners (Code nodes) ◀─┘
n8n ──HTTPS (signed)──▶ https://<deployment>.convex.site/n8n/*
```

Code nodes run in the separate `runners` container, which only allows the `crypto` built-in module.

## Setup

Run these from this folder. You need Docker and `openssl`, or any other way to generate random hex.

1. **Configure.** `cp .env.example .env`, then fill it in:
   - one fresh `openssl rand -hex 32` each for `POSTGRES_PASSWORD`, `N8N_ENCRYPTION_KEY`, `N8N_RUNNERS_AUTH_TOKEN`, `LENDLOOP_N8N_WEBHOOK_SECRET` and `LENDLOOP_INBOUND_SECRET`
   - `LENDLOOP_CONVEX_SITE_URL`: `NEXT_PUBLIC_CONVEX_SITE_URL` from the repo's `.env.local`
2. **Start the stack.**
   ```sh
   docker compose up -d
   docker compose logs tunnel | grep trycloudflare   # note the https URL
   ```
3. **Import and publish the workflows.** They keep their ids, so the error handler stays linked. All three must be published: n8n only calls a published error workflow.
   ```sh
   docker compose exec n8n n8n import:workflow --separate --input=/workflows
   for id in lendloopErrors01 lendloopNotify01 lendloopOverdue1; do
     docker compose exec n8n n8n publish:workflow --id=$id
   done
   ```
   In Git Bash on Windows, run `export MSYS_NO_PATHCONV=1` first so `/workflows` isn't rewritten into a Windows path.
4. **Point Convex at n8n.** Run this from the repo root. The secrets are the same values as in `n8n/.env`.
   ```sh
   pnpm convex env set N8N_NOTIFY_WEBHOOK_URL https://<tunnel>.trycloudflare.com/webhook/lendloop-notify
   pnpm convex env set N8N_WEBHOOK_SECRET <LENDLOOP_N8N_WEBHOOK_SECRET>
   pnpm convex env set LENDLOOP_INBOUND_SECRET <LENDLOOP_INBOUND_SECRET>
   ```
5. **Try it.** `pnpm seed` from the repo root creates demo data. That includes a pending request, which is notified immediately, and an overdue loan.
   - Watch the mock channel with `docker compose logs -f n8n | grep "mock email"`.
   - Open http://localhost:5678 and run **Overdue reminders** with the manual trigger.

**Discord (optional):** put a channel webhook URL in `LENDLOOP_DISCORD_WEBHOOK_URL`, then run `docker compose up -d`. Messages use first names only, with no emails.

**Quick tunnel URLs change** when the `tunnel` container restarts. Repeat the first command of step 4 when that happens, or use a named Cloudflare tunnel for a stable hostname.

## Signing contract

These are the same constants as `convex/shared/automation.ts`:

- Headers: `X-LendLoop-Timestamp` (Unix seconds) and `X-LendLoop-Signature: sha256=<hex>`.
- The signature is `HMAC-SHA256(secret, "<timestamp>.<raw body>")`.
- Requests more than 300 s from now are rejected. Signatures are compared in constant time.
- Each direction has its own secret:
  - `LENDLOOP_N8N_WEBHOOK_SECRET` (in n8n) and `N8N_WEBHOOK_SECRET` (in Convex) sign Convex → n8n.
  - `LENDLOOP_INBOUND_SECRET` signs n8n → Convex.

## Notes

- **No secrets in the workflow JSON.** Secrets live in `.env` (git-ignored) and are read via `$env`. The exported files have no credentials, instance ids or owner data.
- **Mock email lines** mask the address (`t***@example.com`). n8n stores execution data in Postgres. The default retention is fine for a demo; prune it for production.
