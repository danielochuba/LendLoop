# LendLoop

> Borrow what you need. Lend what you don't.

A neighbourhood tool-lending board built with Next.js (App Router), Clerk, Convex and n8n.

**Status:** in progress. Full setup, architecture and security documentation will be added in the docs phase.

## Quick start

```bash
pnpm install
cp .env.example .env.local   # fill in values
pnpm dev
```

## Scripts

| Command          | What it does                                      |
| ---------------- | ------------------------------------------------- |
| `pnpm dev`       | Start the Next.js dev server                      |
| `pnpm lint`      | ESLint, including the project's structure rules   |
| `pnpm typecheck` | Generate route types and run `tsc`                |
| `pnpm test`      | Run the Vitest suite                              |
| `pnpm check`     | Everything CI runs: lint, typecheck, test, format |

## Project conventions

- **Atomic components:** `src/components/{atoms,molecules,organisms,templates}`. A layer may only import from layers below it (enforced by ESLint).
- **Max 100 lines per source file** (ESLint `max-lines`).
- **Single source of truth:** routes live in `src/config/routes.ts`, and brand colours in `src/styles/tokens.css`. No route literals or raw hex values elsewhere.
- **Git:** one branch and one squash-merged PR per phase, using [Conventional Commits](https://www.conventionalcommits.org).
