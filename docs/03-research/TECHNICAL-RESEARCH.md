# Technical Research — KrishiHaat

| Field | Value |
|---|---|
| Compiled | 17 Dec 2026, from official documentation only (see `DOCUMENTATION-REGISTER.md`, SRC-01…36) |
| Stack baseline | Next.js **16.5.2** · TypeScript · Tailwind v4 · Motion · Express **5.3** (separate server) · MongoDB **native driver ^7.10.1** (owner decision, not Mongoose — §9) · BetterAuth + JWT plugin · SSLCommerz sandbox · Gemini · Vitest/Playwright **[Recommendation-stage]** |
| Labelling | **[Fact]** = verified in cited official source · **[Recommendation]** = our inference for KrishiHaat · ⚠️ = version-drift / conflict warning |

---

## 1. Next.js 16 (App Router) — SRC-01…07

- **F-01 [Fact]** Layouts/pages are **Server Components by default**; Client Components (`"use client"`) are for state, event handlers, effects, browser APIs. Server Components can await async I/O and keep secrets server-side. (SRC-01)
  → **KrishiHaat:** public pages (Home details, `/batches`, batch details) fetch from the Express API in Server Components; interactive islands (navbar dropdown, order form, dashboard tables, AI chat) are Client Components. API base URL/JWT fetching happens server-side or via client auth helpers — never bundle server secrets.
- **F-02 [Fact]** Dynamic-route `params` and `searchParams` are **`Promise<…>` and must be awaited** in Next 16 (`layouts-and-pages.md:220,260`). (SRC-02)
  → **KrishiHaat:** `/batches/[id]` page and `/batches` searchParams handling (Challenge 1 URL state) must `await params`/`await searchParams`; typing props as plain objects will fail typecheck — a Module-57 pattern break to expect.
- **F-03 [Fact]** Data fetching: async Server Components with `fetch` or any async I/O; streaming via **`loading.js`** special files (Suspense fallback per segment, prefetched, interruptible navigation). (SRC-02, SRC-06)
  → **KrishiHaat:** implement `loading.tsx` skeletons per route segment (SRS NFR-004) instead of hand-rolled spinners; keep shared dashboard layout interactive while segment loads.
- **F-04 [Fact]** **Route Handlers** (`route.ts`) live only in `app/`, cannot coexist with `page.js` at the same segment, support GET/POST/PUT/PATCH/DELETE/HEAD/OPTIONS (405 otherwise), and are **not cached by default**. (SRC-03)
  → **KrishiHaat:** the assignment mandates a *separate Express server* — **[Recommendation]** do not duplicate APIs as Next route handlers; reserve route handlers only if a thin client-side proxy is ever needed (none planned).
- **F-05 [Fact]** ⚠️ **Middleware is renamed Proxy in Next 16** (`proxy.ts` at project/`src` root, one file); it suits redirects/headers/optimistic checks and is **explicitly not a full session-management or authorization solution**. (SRC-04)
  → **KrishiHaat:** if used at all, Proxy may optimistically redirect unauthenticated dashboard visits, but real enforcement stays in (a) BetterAuth session checks in layouts/data layer and (b) Express middlewares (Challenge 2). This also protects the "reload while logged in must not bounce to Login" rule: an optimistic Proxy redirect on a stale cookie is a known failure shape to test (AC-010).
- **F-06 [Fact]** Deployment: Node.js server (`next build` + `next start`) and Docker support **all** features; static export is limited. (SRC-05)
  → **KrishiHaat:** Vercel (brief's live URL) or Node hosting both fit; nothing in the design needs static export (dynamic dashboards/auth). Keep `build`/`start` scripts intact.
- **F-07 [Fact]** The bundled Authentication guide is structured around DAL + DTOs, Server Components/layout checks, Server Actions, Route Handlers, and optional Proxy optimistic checks. (SRC-07, headings verified)
  → **[Recommendation]** Mirror the spirit without adopting Server Actions for business mutations: mutations go through the Express API (JWT-guarded) so Challenge-2 middlewares remain the single enforcement point.

## 2. TypeScript — SRC-08, SRC-36

- **F-08 [Fact]** `strict` enables the strict family (`strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, …); upgrades may add checks under the same flag. (SRC-08)
  → **KrishiHaat:** both scaffolds already use `strict: true` — keep it; expect occasional new errors after upgrades, budget fixes in commit plan.
- **F-09 [Fact]** For modern Node ESM, `module: "nodenext"` integrates with Node's native ESM (emit flavour follows package `type`); bundler mode (`moduleResolution: "bundler"`) needs no extensions. `paths` remaps imports for the checker only (runtime/bundler must honour it). (SRC-08)
  → **KrishiHaat:** client `moduleResolution: "bundler"` + `@/*` paths (existing); server `nodenext` + `"type":"module"` (existing) mean relative imports need extensions where Node requires them — verify against installed TS version at build.
- **F-10 [Fact]** `noEmit` is an **Emit-section** option; the server scaffold sets `"noEmit": true` while its `start` script runs `node dist/server.js`. (SRC-08 + SRC-36 local files)
  → **[Recommendation]** Split configs: `tsconfig.json` (typecheck, `noEmit`) + `tsconfig.build.json` (`noEmit:false`, `outDir:"dist"`) for production emit — or run production via `tsx`. Gate: AC-072 clean-build test (already in acceptance criteria).

## 3. Tailwind CSS v4 — SRC-09

- **F-11 [Fact]** Official Next.js setup for Tailwind v4: install `tailwindcss @tailwindcss/postcss postcss`, add `@tailwindcss/postcss` in `postcss.config.mjs`, and `@import "tailwindcss"` in `globals.css`; utilities are generated by scanning sources (zero-runtime). (SRC-09)
  → **KrishiHaat:** the scaffold already imports Tailwind in `globals.css` but wires CSS through a Turbopack rule in `next.config.ts` instead of PostCSS — ⚠️ verify which path the installed version actually uses at first build; prefer the documented PostCSS path if the Turbopack rule misbehaves. Theme tokens belong in CSS (`@theme` in v4) — matches the existing `@theme inline` block.
- **F-12 [Fact]** Responsive variants and grid/flex utilities are core v4 features (docs sidebar). (SRC-09)
  → **KrishiHaat:** 3/2/1 batch grid and collapsible dashboard sidebar via breakpoint utilities; equal-height cards via grid stretch + flex column (design phase detail, no API invention needed).

## 4. Motion — SRC-10

- **F-13 [Fact]** ⚠️ Current official package is **`motion`** (formerly Framer Motion): `npm i motion`, import `{ motion } from "motion/react"`; `initial`/`animate`/`whileHover`/`whileInView` (scroll-triggered) and `<AnimatePresence>` for exits. (SRC-10)
  → **KrishiHaat:** assignment says "Motion (framer-motion) as taught in Module 57" — **[Recommendation]** install current `motion` and note the rename in README; course snippets importing `framer-motion` need the import-pathupdate. Use `whileInView` for batch-card reveals + hero entrance (SRS FR-001/NFR-006); keep animations non-blocking for content (AC-067).

## 5. Better Auth — core, MongoDB adapter, sessions — SRC-11…14

- **F-14 [Fact]** MongoDB adapter: install `@better-auth/mongo-adapter` (current docs); `mongodbAdapter(db, { client })` — passing `client` enables **transactions on replica sets/sharded clusters**; standalone servers get no transactions (earlier writes can remain). No schema generation/migration needed for MongoDB. (SRC-11)
  → **KrishiHaat:** Atlas clusters are replica sets (verify the actual cluster type at setup — **[Recommendation]** confirm before relying on auth transactions). ⚠️ Older docs import from `better-auth/adapters/mongodb` — pin package version, then follow matching docs (Register drift warning 1).
- **F-15 [Fact]** The adapter **creates indexes automatically** at instance creation (unique per unique field e.g. `user.email`, `session.token`; index per indexed field), built asynchronously — uniqueness applies once the build finishes; failures (duplicates, missing `createIndex` grant) are logged without changing data. (SRC-11)
  → **KrishiHaat:** duplicate-email protection (AC-004) depends on that unique index having finished building — seed/test sequencing must not race first-boot index creation.
- **F-16 [Fact]** `additionalFields` supports `type` (incl. enum arrays), `required`, `defaultValue` (**JS-layer only; DB field stays optional**), `input` (accept from API/provider input; default true), `returned` (include in responses). Docs' own example marks `role` with `input: false` — "don't allow user to set role". (SRC-12)
  → **KrishiHaat:** `role` and `isVerified` must be server-owned (`input: false`). But registration must *choose* user-vs-operator — resolve via a **database `before` hook** (F-17) or trusted server-side signup wrapper that sanitises role (BR-033), never by trusting client `input`. This is the security-critical design point for AC-003.
- **F-17 [Fact]** Database hooks: `before` can return modified data, return `false` to abort, or throw `APIError`; `after` runs post-commit with transactions. With Mongo transactions a `before` hook may run more than once (retry) — side-effects belong in `after`. (SRC-12)
  → **KrishiHaat:** **[Recommendation]** sanitise `role` (non-user/operator ⇒ `user`) and force `isVerified=false` in the user-create `before` hook; keep it side-effect-free/idempotent for transaction retries.
- **F-18 [Fact]** Sessions are cookie-based (`session_token`); default expiry **7 days**, refresh at `updateAge` (default 1 day); `cookieCache` strategies `compact|jwt|jwe` trade size/readability — and a **revoked session may stay valid on other devices until cache expiry** unless cache is disabled/short. (SRC-13)
  → **KrishiHaat:** session cookie powers client guards (`useSession`); keep cache `maxAge` short or disabled so logout/unverify effects are prompt and reload tests (AC-010) are deterministic. Core schema tables are `user/session/account/verification` (+ plugin tables) — consistent with the assignment's "5 application collections" accounting.
- **F-19 [Fact]** Options: set `baseURL` explicitly (or `BETTER_AUTH_URL` env; inference discouraged); `trustedOrigins` accepts static array, async function, or wildcards; secret from `BETTER_AUTH_SECRET`/`AUTH_SECRET` (unset in production ⇒ throws; generate via `openssl rand -base64 32`); Google via `socialProviders.google {clientId, clientSecret, redirectURI}` defaulting to `/api/auth/callback/google`. (SRC-14)
  → **KrishiHaat:** prod client origin goes into `trustedOrigins`; server origin is `baseURL`; alignment with CORS allowlist is acceptance AC-070. ⚠️ **F-20 [Fact] `emailAndPassword.minPasswordLength` defaults to 8** (SRC-14) — assignment requires ≥6 with upper/lower. **[Recommendation]** explicitly set `minPasswordLength: 6` (+ client composition rules) or a valid-by-brief 6-char password will be rejected by the server.

## 6. Better Auth JWT Plugin (Challenge 2) — SRC-15

- **F-21 [Fact]** Enable server `jwt()` + client `jwtClient()`. Tokens are obtained via `authClient.token()` (recommended), `GET /api/auth/token` with the session Bearer header, or the `set-auth-jwt` response header on `getSession`. These JWTs are **separate from the `session_token` cookie**; the plugin is explicitly *not* a session replacement. (SRC-15)
  → **KrishiHaat:** client keeps cookie session for UI guards and fetches a JWT for `Authorization: Bearer …` API calls (SRS FR-051). ⚠️ Course-era snippets may use the older bearer-plugin mental model — follow installed-version docs.
- **F-22 [Fact]** Verification is JWKS-based: public keys at `/api/auth/jwks` (cacheable; `kid`-driven refetch on rotation), default algorithm **EdDSA/Ed25519**, token **expiry 15 minutes default**, issuer/audience default to `baseURL`; `definePayload` can restrict claims (docs example: id/email/role); a `jwks` table is added to the DB. (SRC-15)
  → **KrishiHaat:** `verifyToken` **[Recommendation]** verifies with a remote JWKS set (`jose`-style, per docs example) checking signature + iss/aud + exp, reads email claim, then role middlewares load the user (role/isVerified can change after issuance — never trust stale role claims alone for authorisation). 15-min expiry ⇒ client must re-fetch via `authClient.token()` on 401-and-retry **or** refresh proactively; pick one behaviour explicitly in AUTHENTICATION design (drives AC-011). The `jwks` table is a plugin/auth collection, outside the 5 application collections (same accounting as session/account).

## 7. Express 5 — SRC-16, SRC-17

- **F-23 [Fact]** In Express 5, **async handlers that reject automatically forward to error handling** (`next(err)`); sync throws are caught; promise chains must be *returned* or end in `.catch(next)`; callback APIs need manual `next(err)`. Error middleware takes `(err, req, res, next)`, is defined **last**, and must delegate via `next(err)` if headers already sent. Default handler sends stack traces except in production (`NODE_ENV=production`). (SRC-16)
  → **KrishiHaat:** controllers can be plain `async` functions; central 4-arg error handler mounted last; services throw typed errors (`status` property honoured by default handler shape). ⚠️ Module-57-era Express 4 patterns (manual async wrappers) are harmless but unnecessary; unreturned promise chains are the crash risk to avoid.
- **F-24 [Fact]** Security guidance: use TLS; **do not trust user input** (incl. validating redirect targets); Helmet sets CSP/HSTS/nosniff/etc. and removes `X-Powered-By`; disable fingerprinting (`app.disable('x-powered-by')`, custom 404/error responses); cookies need `secure`/`httpOnly`/expiry; protect login endpoints against brute force (attempt counters/rate limiting); keep deps audited (`npm audit`). (SRC-17)
  → **KrishiHaat:** **[Recommendation]** add `helmet`, disable `x-powered-by`, custom JSON 404, CORS allowlist (prod client origin only, credentials-aware), `express.urlencoded` for SSLCommerz form POSTs, and rely on BetterAuth's built-in rate limiting (SRC-14 `rateLimit`, on in production by default) for auth endpoints. Return-to redirects after login must be same-origin validated (open-redirect lesson, F-24).

## 8. MongoDB + native Node driver (adopted) — SRC-18…22, SRC-36

Installed: `mongodb ^7.10.1` (SRC-36) — all driver findings below are current-major docs.

- **F-25 [Fact]** Aggregation **pipelines** are the preferred analytics method: stages (`$match` filter → `$group` with `$sum` → `$sort` → `$limit`) chain documents through; pipelines don't modify docs unless `$merge`/`$out` present. (SRC-18)
  → **KrishiHaat:** operator/admin stats + chart series as server pipelines (SRS FR-041): `$match` on operator email / VALID status, `$group` sums (revenue, kg, counts), e.g. revenue-by-category for the admin chart. Averages/counts via `$group` accumulators from the same stage model (no client-side maths).
- **F-26 [Fact]** **Compound operations** (`findOneAndUpdate` etc.) combine read+write in a **single atomic statement** — no data can change between read and write; by default returns the matched document or **`null` when nothing matches**. (SRC-21)
  → **KrishiHaat Challenge 4:** the literal implementation — `findOneAndUpdate({_id, status:'open', availableKg:{$gte:qty}}, {$inc:{availableKg:-qty}})`; `null` ⇒ oversell-loser path (SRS FR-034/035, AC-045). This is the docs-endorsed shape; read-modify-write is the documented anti-pattern.
- **F-27 [Fact]** Update operators include `$inc`/`$set`; violating a unique index throws a duplicate-key error. (SRC-22)
  → **KrishiHaat:** crop-name/tranId uniqueness surfaces as exception → map to 409-style error (SRS FR-071 convention).
- **F-28 [Fact]** Without an index MongoDB scans every document; indexes speed reads but tax writes on every insert/update. `_id` gets a default unique index. (SRC-19)
  → **KrishiHaat:** indexes per SRS FR-063 (batches status/harvestDate/district/category/operatorEmail; orders buyerEmail/batchId; payments tranId/status) are justified by the actual query shapes (FR-008…013 lists, FR-041 stats); don't index everything by reflex.
- **F-29 [Fact]** Multi-document **transactions** give ACID across collections on replica sets/sharded clusters (standalone unsupported); the callback API (`withTransaction(session, …)`, session passed to **every** op) auto-retries transient/commit-unknown errors. (SRC-20; SRC-11 for auth side)
  → **KrishiHaat:** **[Recommendation, optional]** wrap payment-confirmation triples (payment insert + order confirm + stock decrement) and cascade updates (batch + orders) in transactions *if* the Atlas cluster is a replica set — the atomic decrement alone (F-26) already guarantees no-oversell; transactions buy all-or-nothing cascades. Decide in DATABASE design; AC-045/048 must pass either way.
- **F-30 [Fact]** BetterAuth's Mongo adapter on a replica set passes `client` to use transactions by default and retries write-conflict aborts (up to 120s default timeout) — long requests under contention are possible; side-effects belong in `after` hooks. (SRC-11, SRC-12)
  → **KrishiHaat:** set a sane `timeoutMS` on the shared `MongoClient`; keep auth hooks pure (F-17).

## 9. Mongoose (researched; **not adopted** per owner decision) — SRC-23, SRC-24

- **F-31 [Fact]** A Mongoose Schema maps to a collection: casting to SchemaTypes, auto ObjectId `_id`, defaults, path/schema-level indexes via `createIndex` at startup (`autoIndex` — docs recommend disabling in production due to build load). Validation is `pre('save')` middleware (first hook) with built-ins: `required`, number `min/max`, string `enum/match/minLength/maxLength`, plus custom/async validators; **update validators are off unless `runValidators` is set, and they ignore `$inc`**. `unique` is **not** a validator — it's an index helper; duplicates fail with duplicate-key errors once the index exists (race before build completes). (SRC-23, SRC-24)
  → **KrishiHaat:** this enumerates exactly what the native-driver layer must replace by hand (SRS FR-065): per-module TS interfaces + service validators (enums, positivity, future-date, whole-kg), explicit `createIndex` at startup/seed, ObjectId parsing guards. ⚠️ Examiner risk stands (brief says "Mongoose model for each"): mitigate via ADR-002 + README rationale (SRS OD-4). If the instructor requires Mongoose, §8's atomic/aggregation findings carry over unchanged (`findOneAndUpdate`/`aggregate` exist in Mongoose too) — the only casualty is F-31's built-in validation conveniences.

## 10. SSLCommerz (sandbox, hosted checkout) — SRC-25…27

Evidence class: official v4 doc excerpts via search index (direct site fetch failed — Register §Failures). Amounts/limits below are as indexed on 2026-12-17; re-verify sandbox specifics at test time.

- **F-32 [Fact]** Initiate: `POST gwprocess/v4/api.php` (sandbox `https://sandbox.sslcommerz.com/gwprocess/v4/api.php`) with mandatory `store_id`, `store_passwd`, `total_amount` (decimal 10,2; **10.00–500000.00 BDT**), `currency` (3-char, e.g. BDT), unique `tran_id` (string 30), `product_category`, `success_url`/`fail_url`/`cancel_url` (255), customer fields (`cus_name/email/…`); response JSON contains **`GatewayPageURL`** → redirect buyer there. `ipn_url` is "important, not mandatory" in the param docs. (SRC-25)
  → **KrishiHaat:** our tranId must fit ≤30 chars **[Recommendation: short prefixed IDs]**; orders under 10 BDT cannot be gateway-paid — flag for min-order/seed pricing sanity (assignment totals will normally exceed this). Include `ipn_url` (**[Recommendation]**, F-34).
- **F-33 [Fact]** Validate: `GET validator/api/validationserverAPI.php?val_id=…&store_id=…&store_passwd=…&format=json` (sandbox/live hosts differ); response `status` ∈ VALID (success), **VALIDATED** (success, called more than once), INVALID_TRANSACTION; returns tran_id, amount, currency, card_type etc. Docs: "check status before updating your database"; validation requires amount + transaction status valid at SSLCommerz end. (SRC-26)
  → **KrishiHaat:** confirm only on VALID/VALIDATED **and** amount+tran_id match to stored order (SRS FR-076). VALIDATED handling makes retries/idempotent replays safe — **[Recommendation]** treat both as valid evidence but process side-effects (stock decrement/order confirm) exactly once via the atomic guard (F-26) + tranId-keyed payment insert (unique index).
- **F-34 [Fact]** IPN: server-to-server POST to the merchant-configured listener (panel *My Store > IPN Settings*; also `ipn_url` at init) with status ∈ VALID/FAILED/CANCELLED/EXPIRED/UNATTEMPTED + `val_id`/`amount` etc.; docs require validating the notification afterwards via the Order Validation API, then updating the DB — IPN exists precisely so payment records survive browser/session loss. Browser success/fail/cancel redirects are a separate step. (SRC-27)
  → **KrishiHaat:** **[Recommendation]** implement one shared `handleCallback` path for browser-success and IPN (validate → idempotent effects → for browser path, redirect to client result page). Assignment requires the browser flow; IPN is robustness beyond it (SRS marks callbacks mandatory, IPN as the documented reliability net). Also handle EXPIRED/UNATTEMPTED as non-confirming outcomes if they ever arrive.
- **F-35 [Fact]** Sandbox test instruments are published in the official docs (test cards, mobile OTP — values as indexed 2026-12-17). (SRC-25)
  → **KrishiHaat:** use sandbox credentials only; never live keys in repo/env examples (NFR-012). Reconciliation at assignment scale = records comparison: payments collection vs VALID confirmations (admin transactions + revenue, SRS FR-040) — **[Recommendation]** a daily/manual reconciliation check is a VALID-payment-vs-order-status audit query, not a gateway settlement report (none specified in assignment).

## 11. Google Gemini — SRC-28…30

- **F-36 [Fact]** Current JS surface (2026 docs): `import { GoogleGenAI } from "@google/genai"`, `new GoogleGenAI({ apiKey })` or env-detected `GEMINI_API_KEY`/`GOOGLE_API_KEY` (**GOOGLE_API_KEY wins if both set**); `ai.interactions.create({ model, input, system_instruction, generation_config })` → `interaction.output_text`; streaming via `stream: true` events; multi-turn via `previous_interaction_id` or stateless `store:false` with manually resent history (thought/tool steps must be preserved verbatim). (SRC-28, SRC-29)
  → **KrishiHaat:** server module constructs the client from env once; chatbot uses `system_instruction` (KrishiHaat persona + grounding rules) + user `input` containing DB-context (open batches). ⚠️ Do not copy third-party `models.generateContent` tutorials — check the installed `@google/genai` version's API at build. Model name: choose from the live models list/AI Studio at build time (examples in docs change; none is pinned here).
- **F-37 [Fact]** Official security rules: treat the key like a password; never commit it; **never expose keys client-side — "run a backend proxy server to make the actual API calls"**; read from env/secrets manager; unrestricted standard keys are rejected by the API (restricted or authorization keys required). (SRC-28)
  → **KrishiHaat:** exactly the assignment's server-only design (SRS FR-081, AC-063). If the project key is "unrestricted", expect rejection — restrict it to the Gemini API in AI Studio before demo.
- **F-38 [Fact]** Rate limits are per **project** (not per key) across RPM/TPM/RPD; exceeding any dimension errors; RPD resets at midnight Pacific; limits vary by model + usage tier (viewable in AI Studio); spend-based limits on paid tiers return `429 RESOURCE_EXHAUSTED`. (SRC-30)
  → **KrishiHaat:** map provider 429/timeout to the assignment-mandated friendly AI error (empty-state copy, retry hint) — SRS FR-084/101, AC-062. **[Recommendation]** cap context (top-N open batches, trimmed fields) and `max_output_tokens` to stay well inside free-tier TPM/RPD during examiner demos.

## 12. OWASP guidance applied — SRC-31, SRC-32, SRC-17

- **F-39 [Fact]** Authentication: generic login errors regardless of whether user exists/password wrong/account locked (anti-enumeration, incl. timing-discrepancy awareness); passwords stored via a dedicated password-storage scheme (never plaintext — delegated to BetterAuth here, F-16 context); auth pages over TLS only; login throttling/lockout by account; log auth failures. (SRC-31)
  → **KrishiHaat:** login toast must be generic ("Invalid email or password") — note tension with brief's "error toast for wrong credentials" (compatible: generic text satisfies both). Registration duplicate-email messaging vs enumeration: brief expects a duplicate-email error toast (AC-004) — **[Decision]** assignment behaviour wins for this submission; flag the OWASP deviation in SECURITY.md.
- **F-40 [Fact]** Authorization: least privilege, **deny by default**, validate permissions on **every** request, checks enforced server-side at the right location, unguessable/opaque lookup IDs, safe exit on failure, authorization test cases. (SRC-32 headings/recommendations)
  → **KrishiHaat:** this is Challenge 2's design rationale — `verifyToken`+role middlewares on every protected route (SRS FR-053…056), ownership scoping by token email (never client-supplied — also defeats ID-guessing), 403-with-no-mutation on failure. Pair with F-24 (Helmet/TLS/input validation) and NFR-014 CORS/trustedOrigins.

## 13. OpenAPI — SRC-33

- **F-41 [Fact]** Latest published spec is **3.2.1 (10 Sep 2026)**; an OpenAPI Description is a language-agnostic HTTP contract (paths/operations/parameters/requestBodies/responses/components/securitySchemes; root requires `openapi`+`info` and ≥1 of components/paths/webhooks; JWT bearer is a first-class security-scheme example; callbacks/webhooks model out-of-band calls like IPN). (SRC-33)
  → **KrishiHaat:** **[Recommendation]** author `docs/04-architecture/API-SPEC.md` (+ optional machine-readable `openapi.yaml`) describing every SRS §9 endpoint with bearer security, pagination params, and the SSLCommerz callback/IPN webhooks — assignment doesn't mandate the file, but it pins OD-1/OD-2 decisions (prefix, envelope) in one reviewable artefact. Tooling compatibility: verify generator support for 3.2.x at build; 3.0/3.1 descriptions remain conforming choices.

## 14. Testing tooling **[Recommendation-stage — assignment mandates no framework]**

- **F-42 [Fact]** Vitest (docs v5.1.2): `npm i -D vitest`, files named `*.test.*`/`*.spec.*`, `vitest run` for CI mode, reads Vite config or `vitest.config.*`; tip states Vite ≥6.4 / Node ≥22.12 requirements. (SRC-34)
  → **KrishiHaat:** **[Recommendation]** Vitest for server service unit tests (quantity/total/state-machine/atomic-stock logic with mocked repositories) — versions must be checked against the *installed* Node at build time.
- **F-43 [Fact]** Playwright: `npm init playwright@latest` scaffolds `@playwright/test` + config; runs Chromium/Firefox/WebKit headless/parallel with native mobile emulation; HTML reporter + UI mode; Node 22/24/26. (SRC-35)
  → **KrishiHaat:** **[Recommendation]** Playwright for AC flows across roles (guards/reload safety AC-010/071, responsive 360px AC-068, dashboard tables). Live SSLCommerz sandbox redirect flows are external-page dependent — test callback *handlers* at API level (AC-047…052) and keep browser E2E to pages up to the redirect boundary.

---

## 15. Cross-Cutting Conclusions for Architecture Phase

1. **Auth spine is settled:** BetterAuth (Mongo adapter, server) + cookie sessions for UI + JWT plugin tokens (15-min, JWKS-verified) for APIs; role/`isVerified` server-owned via hooks; `minPasswordLength: 6` override (F-20); trustedOrigins/baseURL pinned (F-19).
2. **Challenge 4 has a textbook implementation:** single atomic conditional `findOneAndUpdate` (F-26) — no transaction required for correctness; transactions (F-29) are an optional cascade-hardening choice pending cluster topology.
3. **Native-driver gaps to close manually:** schema/casting/validation/index-builds Mongoose would have provided (F-31) — budgeted in SRS FR-060…066.
4. **Payment robustness beyond the brief:** shared browser+IPN validation path, VALID **and** VALIDATED accepted, exactly-once side effects (F-33/34) — **[Recommendation]**, assignment flow unchanged.
5. **Version drift is the top practical risk:** Next 16 Proxy/async-params (F-02/F-05), Motion rename (F-13), BetterAuth adapter paths (Register warning 1), Gemini Interactions API (F-36). Rule for build phase: *installed version's docs win over course notes.*
6. **Not researched (honest gaps):** Mongo `$jsonSchema` validation, Gemini model catalogue/limits per model, OWASP Input-Validation/Session full texts, SSLCommerz refund APIs (out of assignment scope anyway) — see Register §Failures. None blocks architecture; model choice is a build-time lookup.
