<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

---

**Read `docs/PROJECT-CONTEXT.md` first, every session,** then the linked normative doc for what you're touching (PRD/SRS/BRD, ACCEPTANCE-CRITERIA, API-SPEC, DATABASE, workflows, ADR). If PROJECT-CONTEXT and a normative doc disagree, the normative doc wins — flag the drift, don't silently pick one. Installed-version docs (`node_modules/next/dist/docs/`) win over `docs/03-research/TECHNICAL-RESEARCH.md`; read them before using any Next.js 16 API (breaking changes vs training data: async params/searchParams, Proxy not middleware, typed routes).

## Reality check — check before assuming (verified 2026-12-17)

- **This repo is the client only, and still a bare `create-next-app` scaffold:** `src/app/{layout,page,globals.css,favicon.ico}` only, stock home page and `"Create Next App"` metadata. No features, `components/`, `lib/`, hooks, providers, tests, or CI exist yet.
- **The server is a sibling directory, not in this repo:** `../KrishiHaat-Server/` (own `package.json`; not a git repository at all — don't run git commands there). Entrypoint chain: `src/server.ts` (`dotenv/config`, listen on `PORT`=8000) → `src/app.ts` (credentialed `cors()` restricted to `CLIENT_URL`, Better Auth handler at `/api/v1/auth/*` before `express.json()`, mounts `/api/v1`) → `src/routes/index.ts` (`GET /`). Auth lives in `src/modules/auth/auth.ts` (see AUTHENTICATION.md §7). Extend these scaffolds; don't merge the apps or move `docs/`.
- **`docs/` is not yet committed** (check `git status` — it may be untracked or only staged), and `FOLDER-STRUCTURE.md` draws it at the workspace root — the real path here is `krishihaat/docs/`. Files like `FOLDER-STRUCTURE.md`, `API-SPEC.md`, TEST-PLAN describe the *planned* build (target `lib/api.ts`, `lib/auth-client.ts`, server `modules/<feature>/…`) — verify on disk / in `package.json` before importing or referencing anything.
- **Planned ≠ installed.** Better Auth is now installed and mounted in both apps (client SDK + Express server, AUTHENTICATION.md §7); the JWT plugin, SSLCommerz, Gemini, Vitest and Playwright remain mandated/planned and **not installed** — don't import them until the task that adds them. Server has express 5, cors, dotenv, `mongodb` ^7, better-auth.

## Commands (exact; there are no others)

| Where | Command | Notes |
|---|---|---|
| Client (this repo) | `npm run dev` / `npm run build` / `npm start` | Only scripts defined. `dev` also rewrites the auto-generated blocks at the top of this file — keep them, commit the result. |
| Client | `npm run lint` | ESLint flat config (`eslint.config.mjs`: `eslint-config-next` core-web-vitals + typescript). |
| Client | `npx tsc --noEmit` | **No `typecheck` script exists** — run this manually (passes today). |
| Client | *(no test command)* | No test runner installed. Don't invent `npm test`. When adding tests, follow `docs/08-testing/TEST-PLAN.md` (Vitest + Playwright, mocked SSLCommerz/Gemini). |
| Server (`../KrishiHaat-Server`) | `npm run dev` / `npm run build` / `npm start` / `npm run typecheck` | `dev` = `tsx watch src/server.ts`; `build` = `tsc`; `start` = `node dist/server.js`. Its `npm test` is a placeholder that exits 1 — not a real suite. |

Node is v24 (`node -v` to confirm). Nothing else (no formatter, pre-commit, CI, codegen, OpenCode config) is configured — don't assume hooks will catch mistakes; run lint + typecheck yourself.

## Toolchain quirks an agent will miss

- **Next 16.5.2 + React 19, App Router, Turbopack.** `next.config.ts` sets `reactCompiler: true` (with `babel-plugin-react-compiler`) and `experimental.agentFeedback: true` — don't remove either casually. Root layout uses the typed-route global `LayoutProps<"/">` (`src/app/layout.tsx:20`).
- **Tailwind v4 is CSS-first, no PostCSS config:** `@import "tailwindcss"` + `@theme inline` tokens in `src/app/globals.css`, loaded via the Turbopack CSS rule (`@tailwindcss/turbopack` loader for `*.css`) in `next.config.ts`. Don't add `tailwind.config.*`/PostCSS without checking the installed Next/Tailwind v4 docs.
- **Two different TS conventions, by package:** client = bundler resolution, `@/*` → `src/*` (`tsconfig.json`). Server = ESM `nodenext` with `.ts` import extensions (`./app.ts`), `rewriteRelativeImportExtensions`, `erasableSyntaxOnly`, `verbatimModuleSyntax` (`../KrishiHaat-Server/tsconfig.json`). Never carry one package's import style into the other.
- **Env:** client reads only `NEXT_PUBLIC_*` from `.env.local`; all secrets live in the server's `.env` (`../KrishiHaat-Server/.env`, loaded via `dotenv/config`). `.env*` is git-ignored — never commit, log, or print a secret, token, or password.

## Hard invariants (do not weaken without owner approval + superseding ADR)

1. **Boundary:** business rules, pricing, stock, payments and authZ live on the Express server only. Next.js guards/proxy are UX-only. Client computes display-only mirrors (e.g. live order total); the server recomputes authoritatively.
2. **API:** REST under `/api/v1` (BetterAuth at `/api/v1/auth`), envelope `{success,message,data|errors}`. Server layering `routes → controllers → services → models` — no DB calls in routes/controllers, no HTTP concepts in services. Single client fetch entry point is the planned `lib/api.ts` — don't scatter `fetch(API…)` calls.
3. **⛔ ADR-002 blocker:** Mongoose vs native Mongo driver is *Proposed/unresolved* (owner instruction conflicts with the brief). **Write no data-layer code** (models, collection accessors, `db.ts`) until the owner confirms — the `mongodb` package in the server scaffold is not a decision. Ask, don't guess.
4. **Exactly 5 application collections:** `users, crops, batches, orders, payments`. BetterAuth's `session/account/verification/jwks` are infrastructure outside the count. Never add a 6th, and never reference people by new ID fields — `buyerEmail`/`operatorEmail` snapshots from the token are the scoping keys; scope every query by token email and re-check ownership in the service.
5. **Auth:** verify JWT (JWKS, 15-min) → **401** if missing/invalid; then role + `isVerified` **re-loaded from DB** → **403** if wrong role/unverified/not-owner. Token role claims are advisory only. Registration accepts only `user`/`operator` (else forced `user`), `isVerified` starts `false` server-owned; Admin cannot self-register. Only verified operators can create batches, only from active crops.
6. **Never trust the client:** prices, totals (`qty×pricePerKg + deliveryCharge`), payment status, roles, stock, and `returnTo` targets are server-recomputed/re-validated or allowlisted. Validate all input on the backend (per-module validators); client validation is a UX mirror only.
7. **Money/stock:** SSLCommerz browser/IPN callbacks are hints only — confirm solely via Validation API VALID + amount/`tranId` match, idempotent by `tranId`. Decrement `availableKg` **only** via the single atomic conditional update (`open ∧ availableKg ≥ qty`, `$inc −qty`) after validated payment; never read-modify-write, never negative, pending orders hold no stock. Sold-kg/Sold-Out are derived, never stored counters.
8. **Secrets:** Gemini/SSLCommerz/BetterAuth/Mongo keys are server-env only. The Gemini key never reaches the client bundle — browser calls only our server's `/api/v1/ai/chat`.

## Workflow discipline

- Before coding: identify FR/BR + AC IDs and the traceability row, check `docs/09-planning/ROADMAP.md` ordering, and state the plan (files, data/API changes, tests) before writing code.
- Smallest change that satisfies the requirement. **Never silently modify unrelated functionality** — report unrelated bugs instead of fixing them in the same change. Never silently change approved requirements/architecture; missing or contradictory docs → ask the owner (that includes open edges D-AUTHZ-1 404-vs-403 and OD-3 unverify effects — defaults pending confirmation, not licence to improvise).
- Behaviour/contract changes land **with** their doc updates (`API-SPEC.md`/`DATABASE.md`); decisions needing approval get a *Proposed* ADR in `docs/decisions/`, never a silent edit. No new frameworks, collections, or abstractions without an ADR; reuse existing components instead of forking them.
- Git: feature branches, conventional commit messages, **merge commits (no squash)**, ≥20 client + ≥12 server *meaningful* commits — never artificial commits to hit the count, never squash away counted history, never commit secrets.
- After implementing: run lint + `tsc --noEmit` (+ build, and tests once a harness exists) and report results honestly, failures included; confirm done-ness against `docs/09-planning/DEFINITION-OF-DONE.md` before calling it complete.

## Doc map (read in this order; full map in PROJECT-CONTEXT §9)

| Need | Read |
|---|---|
| What/why | `docs/02-requirements/` (PRD/BRD/SRS), `ACCEPTANCE-CRITERIA.md`, `REQUIREMENTS-TRACEABILITY.md` |
| Assignment demands | `docs/01-discovery/ASSIGNMENT-ANALYSIS.md` |
| How it's built | `docs/04-architecture/` (ARCHITECTURE, API-SPEC, AUTHENTICATION, AUTHORIZATION, DATABASE, INDEXES-AND-QUERIES, FOLDER-STRUCTURE) |
| Money/stock flows | `docs/05-business-workflows/` (ORDER-LIFECYCLE, INVENTORY-MANAGEMENT, PAYMENT-FLOW — read together) |
| UI / tests / planning / standards | `docs/07-design/` · `docs/08-testing/` · `docs/09-planning/` · `docs/11-engineering/` |
| Decisions & open conflicts | `docs/decisions/ADR-001…004`, `docs/MILESTONE-0-REPORT.md` |
