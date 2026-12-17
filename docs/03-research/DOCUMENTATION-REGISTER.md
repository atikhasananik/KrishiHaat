# Documentation Register — KrishiHaat Technical Research

| Field | Value |
|---|---|
| Compiled | 17 Dec 2026 |
| Companion | `TECHNICAL-RESEARCH.md` (findings F-01… cite SRC IDs below) |
| Rule | Only sources actually accessed are listed as evidence. Failed fetches are recorded as failures, never silently replaced by memory. |

**Access codes:** `direct` = page fetched & read · `local` = bundled with installed package in `krishihaat/node_modules` (exact-version docs) · `search` = official-domain page excerpts via web search (search-index evidence, labelled wherever used) · `fail` = attempted, not retrieved.

| SRC | Technology — page/section | URL | Access | Result / relevance | Date |
|---|---|---|---|---|---|
| SRC-01 | Next.js 16 — Server & Client Components | local `node_modules/next/dist/docs/app/getting-started/server-and-client-components.md` (+ https://nextjs.org/docs) | local | ✅ Server Components default; `params: Promise<…>` awaited; secrets stay server-side | 2026-12-17 |
| SRC-02 | Next.js 16 — Fetching Data; Layouts & Pages | local `…/getting-started/fetching-data.md`, `layouts-and-pages.md` | local | ✅ Async server fetch/streaming; `searchParams: Promise<…>` (l.260) | 2026-12-17 |
| SRC-03 | Next.js 16 — Route Handlers | local `…/getting-started/route-handlers.md` | local | ✅ app-dir only; cannot coexist with `page.js` at same segment; 405 on unsupported methods; uncached by default | 2026-12-17 |
| SRC-04 | Next.js 16 — Proxy (ex-Middleware) | local `…/getting-started/proxy.md` | local | ✅ Renamed in v16; single `proxy.ts`; optimistic checks only, **not** full auth/session solution | 2026-12-17 |
| SRC-05 | Next.js 16 — Deploying | local `…/getting-started/deploying.md` | local | ✅ Node build/start scripts; Node/Docker = all features | 2026-12-17 |
| SRC-06 | Next.js 16 — loading.js convention; not-found convention | local `…/api-reference/file-conventions/loading.md`, `not-found.md` | local | ✅ Suspense fallback UI per segment | 2026-12-17 |
| SRC-07 | Next.js 16 — Authentication guide (headings) | local `…/guides/authentication.md` | local | ✅ DAL/DTO + Proxy optimistic-check structure (headings verified; body used only at heading level) | 2026-12-17 |
| SRC-08 | TypeScript — TSConfig Reference (strict, module, noEmit, paths) | https://www.typescriptlang.org/tsconfig | direct | ✅ `strict` family; `nodenext` for Node ESM; `noEmit` listed under Emit; `paths` remapping. (Handbook intro URLs returned 404 — see §Failures) | 2026-12-17 |
| SRC-09 | Tailwind CSS v4 — Install with Next.js; installation | https://tailwindcss.com/docs/installation/framework-guides/nextjs · https://tailwindcss.com/docs/installation/using-vite | direct | ✅ `@tailwindcss/postcss` + `postcss.config.mjs`; `@import "tailwindcss"`; utility scanning | 2026-12-17 |
| SRC-10 | Motion for React — Get started | https://motion.dev/docs/react | direct | ✅ Package `motion`, import `motion/react` (ex-Framer Motion); `initial/animate/whileHover/whileInView`, `AnimatePresence` | 2026-12-17 |
| SRC-11 | Better Auth — MongoDB Adapter | https://better-auth.com/docs/adapters/mongo | direct | ✅ `@better-auth/mongo-adapter`; transactions need replica set + `client`; adapter-built indexes; joins `advanced.database.joins` | 2026-12-17 |
| SRC-12 | Better Auth — Database concepts (additionalFields, hooks, core schema) | https://better-auth.com/docs/concepts/database | direct | ✅ `additionalFields` type/required/defaultValue/input/returned; `input:false` for server-owned fields; database hooks before/after | 2026-12-17 |
| SRC-13 | Better Auth — Session Management | https://better-auth.com/docs/concepts/session-management | direct | ✅ Cookie sessions, 7-day default expiry, cookie-cache strategies + revocation caveat | 2026-12-17 |
| SRC-14 | Better Auth — Options reference (trustedOrigins, baseURL, secret, emailAndPassword, socialProviders) | https://better-auth.com/docs/reference/options | direct | ✅ `trustedOrigins` static/dynamic/wildcard; `BETTER_AUTH_URL`; `minPasswordLength` default 8 (**conflict vs assignment ≥6 — see TR §7**); google provider shape | 2026-12-17 |
| SRC-15 | Better Auth — JWT Plugin | https://better-auth.com/docs/plugins/jwt | direct | ✅ `jwt()`/`jwtClient()`; `/token` + `set-auth-jwt`; JWKS verify (Ed25519 default, 15-min expiry, iss/aud = baseURL); `jwks` table | 2026-12-17 |
| SRC-16 | Express 5 — Error Handling | https://expressjs.com/en/guide/error-handling.html | direct | ✅ Async rejections auto-`next(err)`; 4-arg handlers last; default handler differs dev/prod | 2026-12-17 |
| SRC-17 | Express — Production Security Best Practices | https://expressjs.com/en/advanced/best-practice-security.html | direct | ✅ TLS, don't trust input, Helmet headers, cookie flags, login brute-force throttling, `npm audit` | 2026-12-17 |
| SRC-18 | MongoDB — Aggregation Operations | https://www.mongodb.com/docs/manual/aggregation/ | direct (`/docs.md` rendering) | ✅ Pipelines preferred; `$match→$group($sum)→$sort→$limit` worked example | 2026-12-17 |
| SRC-19 | MongoDB — Indexes | https://www.mongodb.com/docs/manual/indexes/ | direct | ✅ Index-vs-full-scan; write-cost trade-off; default unique `_id` | 2026-12-17 |
| SRC-20 | MongoDB — Transactions | https://www.mongodb.com/docs/manual/core/transactions/ | direct | ✅ Multi-doc ACID; callback API retries transient errors; session must be passed to every op | 2026-12-17 |
| SRC-21 | MongoDB Node driver — Compound operations (`findOneAndUpdate`) | https://www.mongodb.com/docs/drivers/node/current/crud/compound-operations | search | ✅ Single atomic read+write statement; returns matched doc or `null` (default) | 2026-12-17 |
| SRC-22 | MongoDB Node driver — Modify documents (`$inc` etc.) | https://www.mongodb.com/docs/drivers/node/current/crud/update/modify | search | ✅ `$inc/$set` operators; duplicate-key exception on unique violation | 2026-12-17 |
| SRC-23 | Mongoose 9 — Schemas & indexes | https://mongoosejs.com/docs/guide.html | direct | ✅ Schema→collection mapping, casting, auto `_id`, `autoIndex` production caution | 2026-12-17 |
| SRC-24 | Mongoose 9 — Validation | https://mongoosejs.com/docs/validation.html | direct | ✅ Validators incl. required/min/max/enum; `unique` is an index, **not** a validator; update validators off by default, skip `$inc` | 2026-12-17 |
| SRC-25 | SSLCommerz — Developer docs v4 (initiate payment) | https://developer.sslcommerz.com/doc/v4 (+ sandbox-gw mirror) | search | ✅ Mandatory init params, amount range/CT ranges, `GatewayPageURL`, callback + `ipn_url` params (direct fetch of site root failed — see §Failures) | 2026-12-17 |
| SRC-26 | SSLCommerz — Order Validation API | https://sandbox-gw.sslcommerz.com/doc/v4/order-validation.html | search | ✅ GET validationserverAPI with `val_id`; statuses VALID / VALIDATED / INVALID_TRANSACTION; amount/tran checks | 2026-12-17 |
| SRC-27 | SSLCommerz — IPN | https://sandbox-gw.sslcommerz.com/doc/v4/ipn.html (+ overview) | search | ✅ Server-to-server POST statuses VALID/FAILED/CANCELLED/EXPIRED/UNATTEMPTED; must validate afterwards; merchant-panel listener config | 2026-12-17 |
| SRC-28 | Gemini — API keys & security | https://ai.google.dev/gemini-api/docs/api-key | direct | ✅ Env `GEMINI_API_KEY`/`GOOGLE_API_KEY` (latter wins); never expose client-side — use backend proxy; unrestricted keys rejected | 2026-12-17 |
| SRC-29 | Gemini — Text generation / Interactions API / system instructions | https://ai.google.dev/gemini-api/docs/text-generation | direct | ✅ `@google/genai` `interactions.create`, `system_instruction`, `generation_config`, streaming, multi-turn `previous_interaction_id` | 2026-12-17 |
| SRC-30 | Gemini — Rate limits | https://ai.google.dev/gemini-api/docs/rate-limits | direct | ✅ RPM/TPM/RPD per project; RPD resets midnight Pacific; 429 RESOURCE_EXHAUSTED; tier-dependent | 2026-12-17 |
| SRC-31 | OWASP — Authentication Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html | direct | ✅ Generic login errors, TLS-only auth pages, login throttling, secure password storage reference | 2026-12-17 |
| SRC-32 | OWASP — Authorization Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html | direct (headings/recommendations list) | ✅ Least privilege, deny-by-default, validate per request, server-side check location | 2026-12-17 |
| SRC-33 | OpenAPI Specification v3.2.1 | https://spec.openapis.org/oas/latest.html | direct (intro + objects §4.1–4.12 read) | ✅ Latest = 3.2.1 (10 Sep 2026); paths/operations/parameters/responses/securitySchemes (incl. JWT bearer example §4.27) | 2026-12-17 |
| SRC-34 | Vitest — Getting Started (v5.1.2 docs) | https://vitest.dev/guide/ | direct | ✅ `npm i -D vitest`; `.test./.spec.` naming; `vitest run`; Vite ≥6.4 / Node ≥22.12 tip | 2026-12-17 |
| SRC-35 | Playwright — Introduction/Installation | https://playwright.dev/docs/intro | direct | ✅ `@playwright/test`, Chromium/Firefox/WebKit, mobile emulation, HTML reporter, Node 22/24/26 | 2026-12-17 |
| SRC-36 | Project-local truth — installed versions | `krishihaat/package.json` (next 16.5.2), `KrishiHaat-Server/package.json` (express 5.3.0, mongodb ^7.10.1, tsx), both `tsconfig.json`, `src/app.ts` | local files | ✅ Version pins + known scaffold risks (`noEmit` vs `dist/server.js`; `/api/v1` mount) | 2026-12-17 |

## Failures & limitations (recorded, not hidden)

| Attempt | Outcome | Workaround used |
|---|---|---|
| `better-auth.com/docs/adapters/mongodb` and `/docs/adapters` | 404 | Correct path found via search: `/docs/adapters/mongo` (SRC-11) |
| `developer.sslcommerz.com/` direct fetch (×2 routes) | Transport error | Official v4 doc pages via search excerpts (SRC-25…27) — labelled `search` evidence |
| `typescriptlang.org/docs/handbook/tsconfig-intro.html`, `…/compiler-configuration.html` | 404 | TSConfig Reference at `/tsconfig` (SRC-08) |
| `expressjs.com/en/adv/best-practice-security.html` | 404 | Correct path `/en/advanced/best-practice-security.html` (SRC-17) |
| `mongodb.com/docs/drivers/node/current/operations/update-documents/` | 404 | Current CRUD paths via search (SRC-21/22) |
| MongoDB `$jsonSchema` server-side validation | Not fetched | **Not researched** — KrishiHaat relies on service-level validation (SRS FR-065); revisit if DB-level validation wanted |
| Gemini model catalogue / per-model limits table | Page partially read (rate-limits page truncated in fetch) | Model choice deferred to build-time AI Studio check (TR §11) |
| OWASP Input Validation / Session / JWT cheat sheets (full text) | Index presence seen in SRC-31 sidebar; full text not fetched | Claims limited to SRC-31/32/17 fetched content |
| Next.js Authentication guide body | Headings only (SRC-07) | Cited at heading level only |

## Version-drift warnings found during research

1. **BetterAuth Mongo adapter import differs by version:** current docs use `@better-auth/mongo-adapter`; older (1.6-era) docs use `better-auth/adapters/mongodb`. Pin the installed version first, then follow *its* docs.
2. **Motion package renamed:** course material says framer-motion; current official docs install `motion` and import from `motion/react`.
3. **Gemini SDK surface (2026 docs):** examples use the Interactions API (`ai.interactions.create`) — do not copy older `models.generateContent` snippets from tutorials without checking the installed SDK version.
4. **Next.js 16:** Middleware is now **Proxy**; page `params`/`searchParams` are `Promise`s — both differ from Module-57-era patterns.
