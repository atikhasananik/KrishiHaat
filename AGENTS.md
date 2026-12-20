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

**Read `docs/PROJECT-CONTEXT.md` first, every session,** then the linked normative doc for what you're touching (PRD/SRS/BRD, ACCEPTANCE-CRITERIA, API-SPEC, DATABASE, workflows, ADR). If PROJECT-CONTEXT and a normative doc disagree, the normative doc wins — flag the drift, don't silently pick one. Installed-version docs (`node_modules/next/dist/docs/`) win over `docs/03-research/TECHNICAL-RESEARCH.md`; read them before using any Next.js 16 API (breaking changes vs training data: async `params`/`searchParams`, **Proxy not middleware**, typed routes, cache components).

## State of the repo — verified 2026-12-19, not a scaffold any more

**This repo is the Next.js client only; the API is a sibling app.** Both are largely built:

- **Client (`krishihaat/`, ~197 source files)** — App Router with four route groups: public site (`/` with 7 home sections, `/batches`, `/batches/[id]` + pre-order, `/about`, `/payment/{success,fail,cancel}`), auth (`/login`, `/register`, Google button), login-only AI chat (`/ai-assistant`), and the three role dashboards (`/dashboard/{user,operator,admin}` + shared `/dashboard/profile`) built on `DashboardShell`. Better Auth + JWT is wired (`src/lib/auth/auth-client.ts`), every API call goes through `src/lib/api`.
- **Server (`../KrishiHaat-Server/`, own git repo, not in this tree)** — Express 5 + TS with feature modules `auth, users, crops, batches, orders, payments (SSLCommerz), stats, ai (Groq)`, **native MongoDB driver** (ADR-002 Accepted). Entry chain: `src/server.ts` → `src/app.ts` (credentialed `cors()` tied to `CLIENT_URL`, Better Auth at `/api/v1/auth` before `express.json()`, `/api/v1` mount) → `src/routes/index.ts`. Read its `README.md` for the AI/endpoint contract.
- **Not present anywhere:** tests (no Vitest/Playwright despite TEST-PLAN mandating them), CI (`.github/` holds only `copilot-instructions.md`), formatter/pre-commit, codegen. Don't invent `npm test`; run lint + typecheck yourself.
- **Known doc drift:** `docs/PROJECT-CONTEXT.md` still opens with "pre-implementation" and §10 item 1 still calls ADR-002 *Proposed*, while `docs/decisions/ADR-002-DATABASE.md` is **Accepted (native driver)**. Follow the ADR; flag the stale header if you touch the doc.

## Commands (exact; there are no others)

| Where | Command | Notes |
|---|---|---|
| Client | `npm run dev` | `next dev` (Turbopack). Rewrites the auto-generated blocks at the top of this file — keep them, commit the result. |
| Client | `npm run build` / `npm start` | |
| Client | `npm run lint` | Bare `eslint` (flat config `eslint.config.mjs`: `eslint-config-next` core-web-vitals + typescript). No `--fix` script. |
| Client | `npx tsc --noEmit` | **No `typecheck` script.** Run manually; it is part of "done". |
| Server | `npm run dev` / `build` / `start` / `typecheck` | `dev` = `tsx watch src/server.ts`, PORT 8000. Its `npm test` is a placeholder that exits 1. |

Node is v24. Run both apps to exercise anything real: `npm run dev` here (3000) **and** `npm run dev` in `../KrishiHaat-Server` (8000) plus a MongoDB instance.

## Toolchain quirks an agent will miss

- **Next 16.5.2 + React 19.3, App Router, Turbopack.** `next.config.ts` sets `reactCompiler: true` (with `babel-plugin-react-compiler`) and `experimental.agentFeedback: true` — don't remove either casually.
- **Route protection lives in `src/proxy.ts`** (`export async function proxy`, `config.matcher`), not `middleware.ts` — Next 16 renamed the convention. It resolves the role by calling Better Auth `get-session` with the forwarded cookie, so the cookie alone is never trusted.
- **Typed routes:** layouts/pages use the global `LayoutProps<"/">` / `PageProps<...>` helpers. `params`/`searchParams` are async — `await` them.
- **Tailwind v4 is CSS-first, no PostCSS or `tailwind.config.*`:** `src/app/globals.css` starts with `@import "tailwindcss"; @import "tw-animate-css"; @import "shadcn/tailwind.css";` and defines tokens in `@theme inline`. Wired via the `turbopack.rules` `*.css` → `@tailwindcss/turbopack` loader in `next.config.ts`.
- **Design tokens (use these, don't hardcode hex):** `brand-950/900/700/100`, `leaf`, `cream`, `sand`, `harvest`, `ink`, `line`, plus the shadcn `--background/--foreground/--primary/...` set. Fonts via `next/font`: DM Sans = `--font-sans` (body), Sora = `--font-display` (headings, also exposed as `font-display`/`font-heading`).
- **shadcn/ui preset `base-nova` with Base UI primitives** (`@base-ui/react`), lucide icons, CSS variables; `components.json` aliases → `src/components`, `src/components/ui`, `src/lib`, `src/hooks`. `src/components/ui/*` are generated shadcn files (committed) — regenerate rather than restyling by hand, and use `cn` from `@/lib/utils`.
- **Motion layers:** `motion/react` for component animation; **Lenis + GSAP ScrollTrigger only via `SmoothScrollProvider`** (root layout, ADR-008). No second scroll library, no per-page Lenis, and no scroll hijacking inside modals/dropdowns.
- **Toasts:** `sonner` (`src/components/ui/sonner.tsx`). Never `alert()`/`confirm()`.
- **Legacy URL redirects** in `next.config.ts` (`/dashboard/*/harvests` → `*batches`, `add-batch`) — when renaming a route, update nav, redirects, and docs together.
- **`src/assates/`** is the misspelled originals folder for hero photos; optimized derivatives live in `public/images/**`. It is not served and must not be imported.
- **Env:** client reads public `NEXT_PUBLIC_*` from `.env.local`, including `NEXT_PUBLIC_BETTER_AUTH_URL` (Express origin). All secrets live in `../KrishiHaat-Server/.env` (`PORT, CLIENT_URL, BETTER_AUTH_URL, BETTER_AUTH_SECRET, GOOGLE_OAUTH_CLIENT_ID/SECRET, SUPER_ADMIN_EMAIL, MONGODB_URER_NAME/PASSWORD, SSL_*, IMGBB_API_KEY, GROQ_API_KEY/MODEL`). `.env*` is git-ignored — never commit, log, or print a secret, token, or password.
- **Production auth routing (ADR-013):** browser auth and API calls go directly to Express. Set client `NEXT_PUBLIC_BETTER_AUTH_URL` and server `BETTER_AUTH_URL` to the Express HTTPS origin (origin only, no `/api/v1/auth` suffix); set server `CLIENT_URL` to the exact frontend origin for trusted origins and credentialed CORS. Set client `API_ORIGIN` to Express for server-side reads and Proxy lookups (it otherwise falls back to `NEXT_PUBLIC_BETTER_AUTH_URL`). Google callback URI is `<Express origin>/api/v1/auth/callback/google` in production and `http://localhost:8000/api/v1/auth/callback/google` locally. The `API_PROXY_TARGET` rewrite remains optional, not the current production auth path.

## Where things live

| Path | What |
|---|---|
| `src/app/(public)/` | Navbar + Footer + BackToTop shell: home, `/batches`, `/batches/[id]`, `/about`, `/payment/{success,fail,cancel}` |
| `src/app/(auth)/` | Bare `/login`, `/register` (split brand layout) |
| `src/app/(ai)/` | Navbar-only `/ai-assistant` chat shell (deliberately no footer) |
| `src/app/dashboard/` | `ProtectedRoute` + `DashboardShell`; `user/`, `operator/`, `admin/` subtrees each guarded by `allowedRoles`, plus shared `profile/` |
| `src/lib/dashboard/navigation.ts` | **Single source of truth** for sidebar items, role homes, breadcrumb/title. A page not registered here is unreachable from the UI. |
| `src/components/<feature>/` | `home/<section>/`, `about/`, `batches/`, `auth/`, `forms/`, `ai-assistant/`, `payment/`, `layout/{navbar,footer}/`, `dashboard/{shell,shared,admin,operator,user,profile}/`, `ui/` (shadcn), `motion/`, `providers/` |
| `src/lib/api/` | `client.ts` (fetch/JWT core), domain modules (`crops, batches, orders, payments, users, stats`), `server.ts` (RSC reads); re-exported by `src/lib/api.ts` |
| `src/lib/auth/` | `auth-client.ts` (Better Auth + jwtClient), `auth-utils.ts` (role normalisation, safe `returnTo`) |
| `src/lib/ai-assistant/` | `types.ts`, `storage.ts` (localStorage cache), `chat-service.ts` (transport seam), `groq-chat-service.ts` (calls our server) |
| `src/hooks/` | `useKrishiAiChat` (conversation state), `use-mobile` |
| `src/lib/districts.ts` | Canonical 64-district list — mirror of the server constant, never invent district names |

Component files are kebab-case; component exports PascalCase. Keep new UI inside the existing feature folder rather than creating a parallel one.

## Client data & auth plumbing (do not bypass)

- **Browser calls go through `@/lib/api` only** (`apiFetch`, `publicFetch`, `uploadImageTo`, `ApiError`, `queryString`). It attaches the Bearer JWT from `authClient.token()` (in-memory cache, one refetch-and-retry on 401, then redirect to `/login?returnTo=` for dashboard paths), sends `credentials: "include"`, and unwraps the `{success,message,data|errors}` envelope. **Never scatter `fetch(`${API}/…`)` in components.**
- `publicFetch` is for unauthenticated endpoints (crops/batches catalogue). `uploadImageTo` sends multipart to our server, which proxies to ImgBB — there is no image upload route in Next.
- **Server Components must not import `src/lib/api/client.ts`** (it pulls `better-auth/react`). Use `@/lib/api/server`: `fetchPublicCatalog`, `getActiveCropsServer`, `getBatchServer` (`cache: "no-store"`).
- **Guards are UX only:** `src/proxy.ts` (cookie → server `get-session` → role routing, `?returnTo` allowlisted by `isSafeReturnTo` + same-role check) and `ProtectedRoute` (client, with one session refetch before bouncing). The Express API is the security boundary.
- **Payment UI never confirms money:** `PreOrderForm` → server-created checkout URL → redirect to SSLCommerz; `/payment/{success,fail,cancel}` read `?tranId=` and render order state from `listMyOrders()`. Status comes from the server, never from the redirect.

## Hard invariants (do not weaken without owner approval + superseding ADR)

1. **Boundary:** business rules, pricing, stock, payments and authZ live on the Express server only. Next.js guards/proxy are UX-only. Client computes display-only mirrors (e.g. live order total); the server recomputes authoritatively.
2. **API:** REST under `/api/v1` (Better Auth at `/api/v1/auth`), envelope `{success,message,data|errors}`. Server layering `routes → controllers → services → models` — no DB calls in routes/controllers, no HTTP concepts in services. Client entry point is `lib/api` only.
3. **Persistence:** **native `mongodb` driver, no Mongoose/ODM** (ADR-002, Accepted 18 Dec 2026). Server modules use typed collection accessors + hand-written validators. All data-layer code lives in `../KrishiHaat-Server`, never in this client.
4. **Collections:** exactly five application collections (`users, crops, batches, orders, payments`) **plus the sanctioned `ai_conversations`** (ADR-007). Better Auth's `session/account/verification/jwks` are infrastructure outside the count. Never add a 6th; never reference people by new ID fields — `buyerEmail`/`operatorEmail` snapshots from the token are the scoping keys, and every query is scoped by token email with ownership re-checked in the service.
5. **Auth:** verify JWT (JWKS, 15-min) → **401** if missing/invalid; then role + `isVerified` **re-loaded from DB** → **403** if wrong role/unverified/not-owner. Token role claims are advisory only. Registration accepts only `user`/`operator` (else forced `user`), `isVerified` starts `false` server-owned; Admin cannot self-register (env-derived super admin, ADR-005). Only verified operators create batches, only from active crops.
6. **Never trust the client:** prices, totals (`qty×pricePerKg + deliveryCharge`), payment status, roles, stock, and `returnTo` targets are server-recomputed/re-validated or allowlisted. Validate all input on the backend (per-module validators); client validation is a UX mirror only.
7. **Money/stock:** SSLCommerz browser/IPN callbacks are hints only — confirm solely via Validation API VALID + amount/`tranId` match, idempotent by `tranId`. Decrement `availableKg` **only** via the single atomic conditional update (`open ∧ availableKg ≥ qty`, `$inc −qty`) after validated payment; never read-modify-write, never negative, pending orders hold no stock. Sold-kg/Sold-Out are derived, never stored counters.
8. **Secrets:** Gemini-replaced **Groq**, SSLCommerz, Better Auth, Mongo and ImgBB keys are server-env only. The Groq key never reaches the client bundle — the browser calls only our server's `/api/v1/ai/chat` (login required, ADR-007).

## Workflow discipline

- Before coding: identify FR/BR + AC IDs and the traceability row, check `docs/09-planning/ROADMAP.md` ordering, and state the plan (files, data/API changes, tests) before writing code.
- Smallest change that satisfies the requirement. **Never silently modify unrelated functionality** — report unrelated bugs instead of fixing them in the same change. Never silently change approved requirements/architecture; missing or contradictory docs → ask the owner (including open edges D-AUTHZ-1 404-vs-403 and OD-3 unverify effects — defaults pending confirmation, not licence to improvise).
- Behaviour/contract changes land **with** their doc updates (`API-SPEC.md`/`DATABASE.md`/`AUTHORIZATION.md`); shipping a page or component means updating the `DESIGN-DIRECTION.md` superseded-decisions register, `COMPONENT-PLAN.md` and `PAGE-INVENTORY.md` entries. Decisions needing approval get a *Proposed* ADR in `docs/decisions/`, never a silent edit. No new frameworks, collections, or abstractions without an ADR; reuse existing components instead of forking them.
- Git: feature branches, conventional commits (`feat(scope):`, `fix:`, `docs:`, `chore:` — see `git log`), **merge commits (no squash)**, ≥20 client + ≥12 server *meaningful* commits — never artificial commits to hit the count, never commit secrets.
- After implementing: `npm run lint` + `npx tsc --noEmit` (+ `npm run build` when the change is structural, and tests once a harness exists) and report results honestly, failures included; check `docs/09-planning/DEFINITION-OF-DONE.md` before calling it complete.

## Doc map (read in this order; full map in PROJECT-CONTEXT §9)

| Need | Read |
|---|---|
| What/why | `docs/02-requirements/` (PRD/BRD/SRS), `ACCEPTANCE-CRITERIA.md`, `REQUIREMENTS-TRACEABILITY.md` |
| Assignment demands | `docs/01-discovery/ASSIGNMENT-ANALYSIS.md` |
| How it's built | `docs/04-architecture/` (ARCHITECTURE, API-SPEC, AUTHENTICATION, AUTHORIZATION, DATABASE, INDEXES-AND-QUERIES, FOLDER-STRUCTURE) |
| Money/stock flows | `docs/05-business-workflows/` (ORDER-LIFECYCLE, INVENTORY-MANAGEMENT, PAYMENT-FLOW — read together) |
| UI / tests / planning / standards | `docs/07-design/` · `docs/08-testing/` · `docs/09-planning/` · `docs/11-engineering/` |
| Why decisions were made | ADR-001 two deployables · ADR-002 native Mongo driver · ADR-003 BetterAuth+JWT · ADR-004 SSLCommerz validation · ADR-005 env super admin · ADR-006 Groq for Krishi AI · ADR-007 login-only persisted AI chat · ADR-008 Lenis+GSAP scroll layer · ADR-009 same-origin API proxy (production auth) |
| Endpoint contracts / server behaviour | `docs/04-architecture/API-SPEC.md` + `../KrishiHaat-Server/README.md` |
