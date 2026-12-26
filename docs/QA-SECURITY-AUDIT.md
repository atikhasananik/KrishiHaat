# KrishiHaat — QA & Security Audit Report

| Field | Value |
|---|---|
| Date | 2026-12-26 |
| Auditor role | Senior SQA Engineer / Application Security Tester (read-only audit) |
| Client | `krishihaat/` — Next.js 16.5.2, React 19.3, TypeScript, Tailwind v4 |
| Server | `../KrishiHaat-Server/` — Express 5.3, native `mongodb` driver, Better Auth 1.7.30, Stripe SDK 23, Groq |
| Method | Static trace of every route (route→middleware→controller→validator→service→model/index), client trace (page→component→`lib/api`→proxy/guard), pinned-library source verification, existing test suites, lint/typecheck, dependency audit. No production systems touched. |
| Dynamic testing | **BLOCKED for all live-API cases** — see §2. No test account was created against any database because no isolated local database is reachable (see KH-AUD-10). |
| Source changes | None. This report and `docs/QA-TEST-CASES.md` are the only files created. |

**Evidence standard:** *Confirmed* = complete static chain in app code (and, where relevant, pinned library source in `node_modules`) or executed local proof. *Potential* = code pattern present but exploitability/timing depends on runtime or third-party behaviour that was not (and under the constraints, could not be) exercised. Untested areas are marked BLOCKED, never PASS.

**Severity scale:** CRITICAL = full authorization-model compromise; HIGH = major money/stock integrity loss; MEDIUM = meaningful security/business impact, limited precondition; LOW = limited impact; INFO = hygiene/consistency.

---

## 1. Executive Summary

KrishiHaat's server-side core is better than average for an assignment-stage codebase: JWT verification re-loads role/`isVerified` from the DB on every request, ownership scoping is consistently token-derived, the Stripe settle path (signature → amount/currency → atomic conditional stock decrement → idempotency) is correctly built, and there are **zero** known-vulnerable dependencies in either lockfile. Those strengths are real and verified below (§6).

However, the audit confirms **one critical authorization bypass** that nullifies the role model, **one high-severity stock-integrity race** in the money path, and a cluster of medium issues around refunds, operator verification, rate limiting, and redirect/AI-chat hygiene. Several are one-line-class fixes; none should ship to production unfixed.

| Severity | Confirmed count | Finding IDs |
|---|---|---|
| CRITICAL | 1 | KH-AUD-01 |
| HIGH | 1 | KH-AUD-02 |
| MEDIUM | 8 | KH-AUD-03 … KH-AUD-10 |
| LOW | 14 | KH-AUD-11 … KH-AUD-24 |
| INFO | 6 | KH-AUD-25 … KH-AUD-30 |
| **Total confirmed** | **30** | |
| Potential / unverified risks | 10 | KH-POT-01 … KH-POT-10 (§5) |

### 1.1 Scope inventory

| Area | Inspected |
|---|---|
| Client source files (`ts/tsx`) | 228 files, ~23,398 LOC; 241 files total under `src/` |
| Client pages | 27 `page.tsx` (public site, auth, AI chat, 3 role dashboards, payment results, receipt, wishlist) + `src/proxy.ts` |
| Server source files | 80 `.ts` files, ~9,426 LOC |
| Backend endpoints | **53 module routes** + `GET /api/v1/` health + Better Auth catch-all `/api/v1/auth/*splat` |
| Server test files | 8 (`npm test`: **61 passed, 0 failed**) |
| Client test files | 0 (no test script in `package.json`) |
| Dependency audit | `npm audit`: client 0 vulnerabilities (all severities), server 0 |

### 1.2 Environment isolation verdict (compliance with audit condition #9)

The server **cannot** be pointed at an isolated test database without a source change: `../KrishiHaat-Server/src/config/db.ts:6` hardcodes the Atlas shard hostnames (masked: `ac-…-shard-00-0X.….mongodb.net:27017`, replica set `atlas-…`) and `:41` hardcodes database name `"KrishiHaat"`. Credentials come from env (`db.ts:4-5`), but host and DB name have no env override. No local `mongod` binary and no container runtime exists on this workstation (only `mongosh`/Compass clients). Therefore any server run would have connected to the existing Atlas database — which the audit constraints prohibit. **All live dynamic cases are BLOCKED** (see `QA-TEST-CASES.md`); findings below rest on static execution-path evidence, pinned-library source, existing unit tests, and two locally executed proofs (URL-parse redirect proof; grep-verified absences). Stripe/Groq/ImgBB credential *presence* was verified by boolean check only (Stripe key is test-mode `sk_test_…`); no provider was called and no credential value is reproduced anywhere in this report.

### 1.3 Documentation drift found during audit

- Brief/`AGENTS.md` describe SSLCommerz; code, `docs/PROJECT-CONTEXT.md:22,59`, ADR-010 and server README (`:645` "There is no SSLCommerz flow") establish **Stripe Checkout only**. Audit followed code + ADR.
- Application collections are **9**, not 5: core five + `ai_conversations` (ADR-007) + `reviews` (ADR-015) + `notifications` (ADR-016) + `wishlists` (ADR-017). `PROJECT-CONTEXT.md:20,48` still says "five plus two exceptions" — stale re ADR-016/017.

---

## 2. Detailed Findings — CRITICAL / HIGH

### KH-AUD-01 — CRITICAL (Confirmed, static-complete) — Any registered user can promote themselves to `admin` via Better Auth `update-user`
- **Component:** Server auth configuration / Better Auth profile update. **OWASP:** Broken Access Control, Mass Assignment (API Security: Broken Object/Auth Function Level Authorization, Excessive Data Exposure inverse — excessive *writable* fields).
- **Files/lines:** `../KrishiHaat-Server/src/modules/auth/auth.ts:144-149` (`role: { type: "string", …, input: true }`, contrast `isVerified` `input: false` at `:154-159`); hooks at `:162-190` define **only** `user.create.before` — no `user.update.before` anywhere in `src/` (grep: 0 matches). Pinned library `better-auth@1.7.30/dist/api/routes/update-user.mjs:56` (`parseUserInput(ctx.context.options, rest, "update")`) and `:58-62` spreads `...additionalFields` into `updateUser(session.user.id, …)`; `dist/db/schema.mjs:73` blocks only fields with `input === false`, otherwise `parsedData[key] = data[key]`.
- **Root cause:** The registration-time sanitisation (create hook forces non-operator/non-super-admin → `user`) has no update-time counterpart, and `role` is declared user-writable for Better Auth's generic `update-user` endpoint. The correctly-built REST path (`PATCH /admin/users/:id/role`, route `requireSuperAdmin` at `users.route.ts:17-22` + service re-check `users.service.ts:68`) is bypassed entirely because it is not the path taken.
- **Reproduction (static chain; live run BLOCKED by §1.2):** 1) Register any account (`POST /api/v1/auth/sign-up/email`, open registration `auth.ts:107-110`). 2) Sign in (session cookie). 3) `POST /api/v1/auth/update-user` with `{"role":"admin"}`. 4) Fetch JWT (`GET /api/v1/auth/token`) and call any admin endpoint — `verify-token.ts:57` derives effective role from the stored DB role, so the promoted account passes every `requireAdmin` gate.
- **Expected:** Role changes only via super-admin REST endpoint; `update-user` must not accept `role`. **Actual:** `role` is accepted and persisted on the caller's own record; effective role is `admin` immediately.
- **Impact:** Full admin powers for any self-registered account: verify/unverify operators, crop CRUD incl. delete, read all users (incl. emails), all batches/payments with revenue, admin notification list. (Super-admin-only role changes remain env-gated, which is the only reason this is not total platform takeover.) Estimated CVSS 3.1 vector `AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H` ≈ 8.8 (scope unchanged because the env-derived super-admin boundary survives; scored as estimate, not asserted).
- **Remediation (for owner approval; not applied):** Add `databaseHooks.user.update.before` stripping/rejecting `role` (and audit other `input:true` fields), or restrict `role` input per-action; add a regression test: authed `update-user {"role":"admin"}` → role unchanged. Verify live in staging before release.
- **Evidence:** App config + grep absence of update hook (auditor-verified) + pinned library source quoted above. **Status: Confirmed by complete execution-path inspection; live exploitation BLOCKED (§1.2) — one staging run will settle it definitively.**

#### Remediation applied (2026-12-26) — KH-AUD-01

**Status: Fixed in code and unit/hook-verified; live DB-persistence verification BLOCKED pending an isolated staging database (KH-AUD-10). Not marked fully verified.**

- **Files changed (server repo `../KrishiHaat-Server`):** `src/modules/auth/role-policy.ts` (new, pure DB-free policy helpers `resolveRegistrationRole` / `roleUpdateViolation`); `src/modules/auth/auth.ts` (create-hook allowlist + new `user.update.before` guard + explanatory comments); `src/modules/auth/role-policy.test.ts` (new, 11 tests); `package.json` (test script includes new file). No client, schema, middleware, or service changes; no new dependencies.
- **Implemented controls:**
  1. *Registration:* explicit allowlist — `user`/`operator` accepted, absent → `user` default, **`admin` or any other explicit value rejected** (`400 BAD_REQUEST`, never coerced). Env-derived super-admin email still forced to `admin` before the allowlist (ADR-005 preserved). Operator `farmName` requirement and `isVerified:false` server-ownership unchanged.
  2. *Profile/update path:* new `databaseHooks.user.update.before` throws `BAD_REQUEST` ("Role cannot be changed through profile updates.") whenever an update payload carries a defined `role` value — including resending the current role. Throwing is required because Better Auth 1.7 update hooks *merge* returned data and cannot delete keys (verified in `db/with-hooks.mjs`). `role.input` remains `true` because 1.7.30's `input` is boolean-only (no create-only mode; verified `@better-auth/core/dist/db/type.d.mts:45`) and `input:false` would break operator registration.
  3. *Authorized path preserved:* `PATCH /api/v1/admin/users/:id/role` (`requireSuperAdmin` + service guards) untouched; it writes via the native driver and does not pass through Better Auth hooks. No Better Auth admin plugin is installed (checked).
- **Registration role policy now:** `user` ✅ · `operator` ✅ (still unverified until admin verification) · `admin` ❌ rejected · unknown/empty/non-string ❌ rejected · omitted → `user` · super-admin email → `admin` (env-identity exception) · own-role change via profile ❌ rejected · role change by others ❌ super-admin only.
- **Tests:** `role-policy.test.ts` (11 tests: user/operator ok, admin rejected, unknown values rejected incl. `""`, `42`, `null`, `{}`, absent→default, super-admin exception, update-to-admin/operator rejected, operator self-change rejected, profile-only payloads pass) — **all pass**; full server suite **72/72 pass** (61 pre-existing + 11 new); server `tsc --noEmit` pass. Additionally, an in-process smoke run against the constructed auth instance (no DB connection) executed the real hooks: update guard threw `BAD_REQUEST` on `{role:"admin"}` and passed `{name:…}`; create hook resolved operator/user/default correctly, rejected admin/unknown, and still rejected operator-without-farmName (script removed after run).
- **Remaining limitations / BLOCKED:** Live end-to-end verification (register → attempt `update-user` escalation → assert **DB-persisted** role unchanged; super-admin workflow live run; Google OAuth path) remains **BLOCKED** — `db.ts` hardcodes the Atlas host/DB (KH-AUD-10) and no isolated local MongoDB exists; the real database was not touched. Staging checklist: stand up isolated DB → register buyer → `POST /api/v1/auth/update-user {"role":"admin"}` expect 400 + DB role still `user` → same with `"operator"` → register with `"admin"` expect 400 → super-admin `PATCH /admin/users/:id/role` still succeeds → profile name/image update still succeeds.
- **Behavior-change note:** explicit invalid roles at registration are now *rejected* where BR-033 previously coerced them to `user` (owner-directed KH-AUD-01 fix spec; both behaviors are safe, rejection is the stricter contract). `AUTHENTICATION.md §3.1` wording should be aligned by the owner at next doc pass.

### KH-AUD-02 — HIGH (Confirmed, static) — Batch `totalKg` edit resurrects sold stock (stale read-modify-write race)
- **Component:** Server batches service (operator update) × payments settle path. **OWASP:** Insecure Design / Business-logic race condition.
- **Files/lines:** `../KrishiHaat-Server/src/modules/batches/batches.service.ts:432` (read `existing`), `:460-467` (`soldKg = existing.totalKg - existing.availableKg`; `$set.availableKg = patch.totalKg - soldKg`), awaited crop lookup `:470-480` between read and write, final write `:494-498` filters only `{_id, operatorEmail, status:"open"}` — no `availableKg`/`totalKg` version condition, no transaction. Contrast the correct settle decrement at `payments.stripe.service.ts:354-362`.
- **Root cause:** `availableKg` is recomputed from a stale snapshot and written absolutely (`$set`), not adjusted conditionally/`$inc`-atomically.
- **Reproduction (interleaving):** Batch `availableKg=10`. Operator edits `totalKg` (reads 10). Concurrently a buyer's payment settles and atomically decrements to `0`. Edit then writes back `availableKg = newTotal - (oldTotal-10)` — i.e. restores kg that were just sold. The same kg can be sold again; the second settle's decrement fails → `refund_pending` (see KH-AUD-05).
- **Expected:** Edit's availability computation must be atomic w.r.t. settles (conditional update on expected `availableKg`/`totalKg`, or transactional `$inc` adjustment). **Actual:** Lost-update window spanning two awaits.
- **Impact:** Phantom inventory, oversell, paid-but-unfulfillable orders, manual refund burden, revenue/stock inconsistency. Requires concurrent settle during an operator edit — plausible at harvest-release peaks. **Remediation:** Conditional `findOneAndUpdate` including expected `availableKg` (retry-on-mismatch) or move computation into a transaction with the settle path; add concurrency test. **Status: Confirmed (code path); live race BLOCKED (§1.2).**

#### Remediation applied (2026-12-26) — KH-AUD-02

**Status: Fixed in code and unit-verified; live concurrent-transaction reproduction BLOCKED pending an isolated replica-set staging MongoDB (KH-AUD-10).**

- **Files changed (server repo):** `src/modules/batches/batches.service.ts` (only production change), `src/modules/batches/batches.stock-update.test.ts` (new, 7 tests), `package.json` (test list). Payments/orders/frontend untouched; settle semantics and webhook idempotency unchanged.
- **New concurrency-control strategy — atomic conditional `$inc` delta (no transaction, no JS lock):** a pure exported helper `buildTotalKgUpdate(snapshot, newTotalKg)` (`batches.service.ts:445-465`) derives `soldKg = totalKg − availableKg` (committed = settled only; pending orders hold no stock per existing lifecycle), rejects `newTotalKg < soldKg`, and returns `deltaKg = newTotalKg − snapshotTotal` plus write-time guard `minAvailableKg = snapshotTotal − newTotalKg`. `updateBatch` keeps its read-time validations (owner/open/crop/date, precise 400 below-sold message) but the write is now a single `findOneAndUpdate` (`:544-555`): filter `{_id, operatorEmail, status:"open", totalKg: snapshotTotal, availableKg: {$gte: minAvailableKg}}`, update `{$set: {…fields, totalKg}, $inc: {availableKg: deltaKg}}`. MongoDB single-document atomicity makes filter+update indivisible.
  - *Edit vs settle:* settle changes only `availableKg`; `$inc` applies the delta to the **current** value, so settled kg stays sold (`sold′` includes any interleaved settle) — resurrection impossible. A decrease overtaken by a settle fails the `$gte` guard atomically → existing 409 conflict.
  - *Edit vs edit:* `totalKg` equality guard → loser gets 409 (existing path).
  - *Invariants:* `available′ ≥ 0` by the `$gte` guard; `available′ ≤ total′` by induction from create (`available=total`) and the two `$inc` writers. Post-fix writer audit (grep): exactly three `availableKg` writes remain — create insert (`:90`), batch-edit `$inc` (`:548`), settle `$inc` (`payments.stripe.service.ts:360`); the absolute `$set` is gone.
- **Tests:** `batches.stock-update.test.ts` (7 tests: no-op delta, increase, below-committed rejection, decrease-to-exactly-sold → available 0, sold-out grow/shrink, interleaved-settle arithmetic preserving sold, guard-threshold blocking an overtaken decrease) — **all pass**; full server suite **79/79 pass** (72 prior + 7 new); server `tsc --noEmit` pass; server has no lint script (N/A).
- **Remaining limitations / BLOCKED:** true concurrent reproductions (edit-vs-settle race, two-buyer last-kg race against a live DB, transaction-abort atomicity) were **not executed** — no isolated replica-set MongoDB exists here and `db.ts` hardcodes Atlas (KH-AUD-10), which was not touched. Evidence is helper unit tests + single-document atomicity semantics + unchanged settle path. Staging checklist: replica-set test DB → seed open batch → concurrent settle + totalKg-decrease to below-sold (expect 409, stock intact), settle + totalKg-increase (expect `available = post-settle + delta`), two settles for last kg (exactly one VALID, loser `refund_pending` per KH-AUD-05 — separate finding, not addressed here). KH-AUD-20 (`minOrderKg` vs patched `totalKg`) deliberately untouched (out of scope).

---

## 3. Detailed Findings — MEDIUM

### KH-AUD-03 — Unverified operators retain full management of existing batches and fulfilment
- **Files:** `batches.route.ts:18-31` (create/upload correctly use `requireVerifiedOperator`) vs `:32-34` (`PATCH /batches/:id`, `/status`, `DELETE` use only `requireOperator`); delivery routes `orders.route.ts:28-39` likewise. Services check ownership only (`batches.service.ts:434-436,514-516,550-552`; `orders.service.ts:231-233`). Contradicts `require-role.ts:50` comment ("only create/**manage** harvests once verified").
- **Repro:** Operator verified → creates batches → admin unverifies (`users.service.ts:48-52`) or role round-trip resets verification (`:88`) → operator still reprices, deletes, dispatches/cancels batches with paid orders, and marks deliveries. **Expected:** Unverify suspends selling/fulfilment. **Actual:** Only *new* listings/uploads are blocked (if that narrower semantics is intended, code comment + `AUTHORIZATION.md` must be corrected — owner decision D-AUTHZ/OD-3 territory; flagged, not assumed). **Impact:** Revoked/suspended operators keep handling buyer money-adjacent fulfilment. **Status: Confirmed (static).**

### KH-AUD-04 — No rate limiting on the REST surface (auth-adjacent, orders, uploads, wishlist); AI limiter is per-IP only with no per-user cap
- **Files:** Sole limiter in server `src/` is `modules/ai/ai.rate-limit.ts:9-21` (20/min/IP, `POST /ai/chat` only, no `keyGenerator`, no `trust proxy` in `app.ts:1-34`). `app.ts:9-29` mounts no limiter. Uploads: `users.route.ts:25-30` (any authenticated role), `batches.route.ts:25-31` — each call consumes server-side ImgBB quota (`utils/imgbb.ts:108-113`) with only the 5 MB size cap (`imgbb.ts:26-36`). Order creation (`orders.route.ts:12`) creates a pending order + Stripe session + notifications per call. Better Auth library default production limiting (100/10s, memory store) partially covers `/auth/*` only; the app sets no `rateLimit` option (`auth.ts:92-191`).
- **Repro:** Free self-registered account loops `POST /users/upload-image` (5 MB each) until ImgBB quota/502s break legitimate uploads; or loops order creation/wishlist cycling (each save re-notifies operator+admins, `wishlist.service.ts:58-85`). AI: many IPs/accounts sustain 20/min each with 50×2000-char histories (`ai.validation.ts:4-5,48-82`). **Expected:** Per-account + per-IP limits on quota-consuming and spam-enabling endpoints. **Actual:** Only per-IP AI chat limit exists. **Status: Confirmed (absence verified by grep); abuse volume BLOCKED (needs live server).**

### KH-AUD-05 — Paid-but-unfulfillable orders end in `refund_pending` with no automatic Stripe refund; batch cancel/delete/dispatch leave live Checkout Sessions payable
- **Files:** Settle stock failure → payment `VALID` + order `cancelled/refund_pending` (`payments.stripe.service.ts:320-333,354-382`). Grep-verified: **no** `refunds.create`, `sessions.expire`, or `charge.refunded` handling anywhere in server `src/`. Cancel cascades only `status:"confirmed"` orders (`batches.service.ts:618-624`); delete blocked only by confirmed/dispatched/delivered orders (`:517-526`); dispatch changes only batch status (`:532-540`).
- **Repro:** Buyer opens Checkout; operator cancels batch (or stock sells out, KH-AUD-02); buyer completes the still-valid session → charged, then `refund_pending`, money held for manual dashboard refund; DB `VALID` vs Stripe can desync after manual refund (see KH-POT-03). **Expected:** Expire open sessions on batch terminal transitions; auto-refund (or pre-charge stock re-check surfacing failure before capture where the provider allows). **Actual:** Charge first, discover unfulfillable after. **Impact:** Buyer money held, support load, trust/reputation. **Status: Confirmed (static).**

### KH-AUD-06 — Batch delete-guard TOCTOU: batch with a just-confirmed paid order can be deleted
- **Files:** `batches.service.ts:517-521` (`hasConfirmedOrders` check) and `:523-526` (`deleteOne`) are separate non-atomic operations.
- **Repro:** Guard reads "no confirmed orders" → payment settle commits a confirmed order → `deleteOne({_id, operatorEmail})` succeeds → paid order's batch is gone; delivery requires the batch (`orders.service.ts:228-240`) → undeliverable paid order. **Expected:** Atomic guarded delete (single conditional operation or transaction). **Actual:** Check-then-act race. **Status: Confirmed (static pattern); timing exploitation BLOCKED.**

### KH-AUD-07 — Open redirect after login via `returnTo=/\evil.com`
- **Component:** Client auth-utils + Next proxy. **Files:** `src/lib/auth/auth-utils.ts:30-32` (`path.startsWith("/") && !path.startsWith("//")` — blocks `//host`, not `/\host`); `src/proxy.ts:68-82` (segment checks pass for `/\evil.com`), `:84-86`, `:122-125` (`NextResponse.redirect(new URL(path, request.url))`).
- **Evidence (executed locally):** `new URL("/\\evil.com","https://good.example/login").href` → `https://evil.com/` (WHATWG URL treats `\` as a path separator for special schemes). **Repro:** Signed-in victim opens crafted `/login?returnTo=/\evil.com` → redirected off-origin (phishing page). No token rides the redirect, hence MEDIUM not HIGH. **Remediation:** Reject `\` anywhere; parse with `new URL(path, origin)` and assert `url.origin === origin`. **Status: Confirmed (executed proof).**

### KH-AUD-08 — AI chat history in `localStorage` survives logout and leaks across accounts on a shared browser
- **Files:** `src/lib/ai-assistant/storage.ts:29` (key), `:97-117` (load/save); `clearStoredConversations()` at `:123` is **defined but never called** (grep: definition only — auditor-verified). Logout handlers clear only JWT/session (`dashboard-shell.tsx:33-38`, `AuthNav.tsx:19-24`). Next account inherits local chats when they have no server history (`KrishiAiAssistantPage.tsx:74,88` hydrate only `if (list.length > 0)`).
- **Repro:** User A chats on shared browser → logs out → User B logs in with empty server history → sees A's conversation titles/messages. Contrast correct in-tree pattern: notification store keyed by `userId`, discarded on switch (`notification-provider.tsx:61-72`). **Impact:** Cross-account privacy leak (the AI chats are the user's own, but B should never see A's). **Status: Confirmed (static).**

### KH-AUD-09 — Client can forge `assistant` history that is persisted and sent to Groq as ground truth
- **Files:** Roles `user|assistant` accepted (`ai.validation.ts:7,69-75`); only last-message-is-user enforced (`:90-94`), no alternation/first-message check; history forwarded verbatim after the system prompt (`ai.service.ts:732-735`) and persisted (`ai.service.ts:62-114`; `ai.controller.ts:52-65`). Client re-sends stored history (`groq-chat-service.ts:61-75`).
- **Repro:** Authenticated user submits history containing fabricated assistant turns ("Confirmed: price is ৳40/kg, in stock") → model may treat them as prior facts; non-marketplace paths lack the output-grounding check applied to marketplace prices (`ai.service.ts:468-479,679-688` vs `:572-612`). **Mitigations present:** system prompt instructs treating user/JSON strings as data (`ai.system-prompt.ts:38-40`); own-conversation only. **Impact:** Misinformation integrity (fake prices/policies attributed to Krishi AI), persisted across sessions. **Status: Confirmed (static); model behaviour BLOCKED (no provider call made).**

### KH-AUD-10 — Production Atlas host + database name hardcoded; no environment separation (also blocks safe testing)
- **Files:** `../KrishiHaat-Server/src/config/db.ts:6` (shard hostnames + replica set literal; values masked in this report), `:41` (`client.db("KrishiHaat")`). No `MONGODB_URI`/host/db env override exists. Contrast `auth.ts:56-89` production validation for origins/secrets.
- **Impact:** (a) Any dev/test run of this code necessarily targets the same Atlas cluster/database as production — a standing risk of test/dev writes corrupting real data, and the reason §1.2 BLOCKED every live case. (b) Deploys cannot separate staging/production data. (c) Settle transactions require a replica set (`payments.stripe.service.ts:137,252` `withTransaction`), so a standalone local MongoDB would fail finalization — there is no supported local-dev topology. **Expected:** Host/URI/DB from env with fail-fast validation; separate test DB name. **Status: Confirmed (auditor-read lines 4-6, 41).**

---

## 4. Detailed Findings — LOW / INFO (all Confirmed unless noted)

Format compressed: *component · files · root cause → impact · remediation direction (not applied) · status.* Each was verified by direct read/grep by the auditor or by pinned-source inspection cited in §6.

### LOW

- **KH-AUD-11 — Unbounded list endpoints and uncapped `page` (skip-scan DoS / bulk dump).** `users.service.ts:32` (all users to admin, no limit), `crops.service.ts:15,19`, `batches.service.ts:423` (admin all batches), `orders.service.ts:113-116,193-196` (owner lists, unbounded). Batch validators cap `limit ≤60` but not `page` (`batches.validation.ts:154-155,220-221`) → `$skip:(page-1)*limit` (`batches.service.ts:188,396`). Mostly admin/owner-scoped (blast radius limited); response memory grows with data. *Fix:* paginate all lists; cap `page` (reviews/notifications/wishlist already cap ≤10,000 — mirror them).
- **KH-AUD-12 — Public batch payloads expose every operator's email; batch detail ignores status.** `batches.route.ts:14-15` public; `toBatchDto` spreads `...batch` incl. `operatorEmail/operatorName` (`batches.service.ts:34-43`); `getBatchById` (`:357-361`) has no status filter (cancelled/delivered fetchable unauthenticated; browse correctly filters `open`, `:155`). Unauthenticated enumeration at limit 60/request harvests business emails (reviews deliberately strip emails — `reviews.service.ts:41-50` — so this looks unintended). *Fix:* DTO allowlist without `operatorEmail`; decide detail visibility for non-open batches.
- **KH-AUD-13 — Password floor is 6 characters; production secret-strength unchecked.** `auth.ts:107-110` `minPasswordLength: 6`, no composition options. Production validation (`auth.ts:56-89`) checks `BETTER_AUTH_SECRET` non-empty only, no minimum length/entropy. Partially offset by library prod rate-limiting (KH-AUD-04). *Fix:* ≥10–12 chars for passwords; minimum-length check for the auth secret at startup.
- **KH-AUD-14 — Logout failure leaves the in-memory JWT alive; in-flight token survives token clearing.** `AuthNav.tsx:19-24` and `dashboard-shell.tsx:33-38`: `await signOut(); clearApiToken(); …` with no `try/catch/finally` — if `signOut()` rejects, token is never cleared and no navigation/error occurs. Related: `lib/api/client.ts:64-70` generation bump prevents *caching* a raced fetch but still returns the fetched token to its caller. *Fix:* `finally { clearApiToken(); }` + route to login regardless; invalidate in-flight results on generation change.
- **KH-AUD-15 — Next proxy fails open in several cases (UX layer only; API boundary holds).** `src/proxy.ts:100-102` (no session cookie → `next()` even for `/dashboard/…`), `:42` (no base URL → `"unavailable"`), `:50` (non-OK `get-session` incl. 401 treated as infrastructure failure), `:55,58-60` (unparseable body/timeout) → `:105-107` `next()`. `:30-34` only *warns* if production base URL is unset, silently disabling proxy role routing. No data exposure: `ProtectedRoute` gates children rendering (`ProtectedRoute.tsx:40-67`) and data calls require a JWT — but wrong-role/unauthenticated visitors receive the page shell. *Fix:* treat 401 as logged-out; fail closed for dashboard paths when the lookup errors repeatedly; throw (not warn) on missing production config, mirroring `next.config.ts` rewrite validation.
- **KH-AUD-16 — Client `returnTo` handling diverges from proxy same-role rule (wrong-role dead-ends).** Proxy enforces same-role targets (`proxy.ts:73-80`); login/register forms only check `isSafeReturnTo` (`LoginForm.tsx:41-44,111`; `RegisterForm.tsx:54-57,115`) → buyer returning to `/dashboard/admin` lands on Access-Denied instead of role home. No leak (children not rendered). *Fix:* reuse one same-role safe-target helper client-side.
- **KH-AUD-17 — No security-headers / `X-Powered-By` hardening in code (server + client).** Server `app.ts:9-29` sets no helmet/headers and never disables `x-powered-by` (grep: 0; `helmet` not a dependency, server `package.json:17-28`). Client `next.config.ts:33-88` has no `headers()` (no CSP/`frame-ancestors`/HSTS declarations) and no `poweredByHeader:false`. Runtime/edge-injected headers unverifiable statically. *Fix:* add baseline headers (at minimum `nosniff`, `X-Frame-Options`/`frame-ancestors`, HSTS in prod) at one layer, deliberately.
- **KH-AUD-18 — Payment stamped `VALID` before stock/order outcome; revenue aggregates count refund-pending revenue.** Settle marks `VALID` (`payments.stripe.service.ts:320-333`) before order/stock checks (`:335-382`) in the same transaction (commits atomically as VALID+`refund_pending`/`stripeReviewRequired`), but admin/operator revenue sums all `VALID` ignoring those flags (`payments.service.ts:40-50,67-71`) → overstated revenue. Receipt correctly blocks such orders (`orders.service.ts:144-146,168-170`). *Fix:* exclude `refund_pending`/`stripeReviewRequired` from revenue sums, or stamp a distinct status.
- **KH-AUD-19 — No idempotency key / duplicate-pending prevention on order creation.** `POST /orders` (`orders.validation.ts:24-73`, `orders.service.ts:33-101`) has no per-buyer/batch dedupe and no client idempotency key; orders unique index is only `tranId` (`index-definitions.ts:26-30`). Double-submit/replay creates multiple pending orders + Stripe sessions (orphan-session spam; pending holds no stock, so no oversell). *Fix:* Idempotency-Key header support or unique partial index on open pending (buyer, batch).
- **KH-AUD-20 — `totalKg`-only patch can make `minOrderKg > totalKg` (unsellable batch).** Validator checks min≤total only when both patched (`batches.validation.ts:134-140`); service checks it only when `totalKg` absent (`batches.service.ts:482-488`) and `totalKg ≥ soldKg` (`:459-468`) but never `≥ existing.minOrderKg`. E.g. total 100/min 50 → patch total 40 passes; no order can satisfy `minOrderKg ≤ qty ≤ availableKg`. *Fix:* always validate resulting (minOrderKg, totalKg, soldKg) triple.
- **KH-AUD-21 — Oversize/malformed JSON returns generic 500 instead of 413/400.** Webhook raw body capped 100kb explicitly (`app.ts:26`); general `express.json()` (`app.ts:28`) has no explicit limit (framework default) and the central handler passes through only `AppError`, mapping everything else to a logged generic 500 (`error-handler.ts:23-28`). Clients/monitors cannot distinguish client-caused payload errors. *Fix:* explicit `limit` + body-parser error mapping to 413/400 envelope.
- **KH-AUD-22 — Auth forms: Enter key does not submit; registration profile image silently discarded.** No `<form>`/`onSubmit` in `src/components/forms/` — submit is button `onClick` only (`LoginForm.tsx:115-116,146-148`; `RegisterForm.tsx:119,210-213`), so Enter in a field does nothing. Registration collects a profile image into state (`RegisterForm.tsx:144-152`) but the `signUp.email` payload (`:82-92`) sends no image (in-code comment `:37-38` admits "not sent yet"); the user is never told. *Fix:* real `<form>` submission; either upload-then-signup or remove the control.
- **KH-AUD-23 — Operator crop picker labels options by category, not crop name.** `batch-form.tsx:172-175` `label: crop.category`, rendered at `:192-194` — multiple crops in one category (e.g. two Fruits) are indistinguishable when creating a batch (wrong-crop selection risk). *Fix:* label with crop `name` (category as secondary text).
- **KH-AUD-24 — Admin dashboard swallows data errors as empty states.** `src/app/dashboard/admin/page.tsx:99-101` catch → `setRecentUsers([])` rendered as "no users" (`:250-253`); same pattern for crops on user home (`user/page.tsx:65-67`). Operators/admins cannot distinguish "empty" from "failed to load" → wrong operational decisions. *Fix:* error state with retry, matching the pattern already used on other dashboard pages.

### INFO

- **KH-AUD-25 — Expired Checkout session marks order `failed`, not `cancelled`** (`payments.stripe.service.ts:130-134,163-171` always `$set {status:"failed"}`). Reporting/UX inconsistency only.
- **KH-AUD-26 — 403-vs-404 existence oracle on operator batch/order endpoints** (load-then-403: `batches.service.ts:434-436,514-516,550-552`; `orders.service.ts:189-191,231-233`) vs uniform-404 buyer scoping (`orders.service.ts:127-132`; notifications/wishlist likewise). Minimal impact (IDs unguessable; batches public) — consistency item for the open D-AUTHZ-1 decision. Owner to pick one convention.
- **KH-AUD-27 — `tranId` generated with `Math.random()`** (`orders.model.ts:48-52`, time-prefixed). Unique index prevents duplicates, but a collision surfaces as an unhandled 500 (no retry at `orders.service.ts:85`); `tranId` is not a credential server-side (lookups are `_id`+token email). *Fix:* `crypto.randomUUID()`-based IDs + insert retry.
- **KH-AUD-28 — Payment identifiers travel in URL query strings** (`session_id` GET param `payments.ts:55-59`; `tranId`/`session_id` on success page `payment-result.tsx:155-158,190-194`) → browser history/proxy logs. Owner-scoped verify limits usefulness to others. Prefer POST-body or hash-fragment transport for `session_id`.
- **KH-AUD-29 — Footer social links are dead placeholders** (`social-links.ts:16-22`, five `href:"#"`, documented in-file as placeholder). Remove or wire real URLs before launch.
- **KH-AUD-30 — Money-path transactions require a MongoDB replica set** (`payments.stripe.service.ts:137,252`). Fine on Atlas; a standalone local MongoDB (the usual dev setup) would fail every finalization with retry loops. Deployment/dev-topology constraint — document or provide replica-set local instructions (compounds KH-AUD-10).

---

## 5. Potential risks (NOT confirmed — require runtime/third-party verification)

| ID | Risk | Why only potential | Evidence (static) |
|---|---|---|---|
| KH-POT-01 (LOW) | Upload MIME spoofing (no magic-byte sniffing) | File is memory-only, forwarded to ImgBB, never served by this app; ImgBB likely decodes/validates | `utils/imgbb.ts:29-35` fileFilter trusts client `file.mimetype`; declared type/name forwarded `:118-136` |
| KH-POT-02 (MEDIUM) | Batch-cancel cascade non-atomic: crash between batch commit (`batches.service.ts:584-593`) and order cascade (`:620-623`) leaves paid `confirmed` orders on a `cancelled` batch | Requires crash in a narrow window; no runtime test possible | Read of both writes; no transaction wrapping them |
| KH-POT-03 (LOW) | Manual Stripe-dashboard refund/dispute never syncs back (no `charge.refunded` handling; event switch `:700-730` ignores unknown events) | No in-app refund feature exists; desync needs manual ops action | Grep: no refund/dispute handling in `src/` |
| KH-POT-04 (LOW) | Copied JWT usable ≤15 min after logout (stateless; `verify-token.ts` never consults sessions) | Requires prior token theft; role/deletion changes *do* take effect immediately via DB reload | `auth.ts:127-132` 15m; `verify-token.ts:37-62` |
| KH-POT-05 (MEDIUM) | Verified operator steers AI via crafted batch `title`/`farmName` embedded in the **system** prompt grounding | `JSON.stringify` blocks structural breakout (`ai.service.ts:225-247,721-723`); price fabrication is discarded (`:679-688`); semantic steering unproven without model calls | Grounding fields `ai.service.ts:205-248` incl. operator-controlled text ≤140 chars (`batches.validation.ts:64`) |
| KH-POT-06 (MEDIUM) | AI rate-limit identity unreliable behind proxy/serverless topology (no `trust proxy`, no `keyGenerator`) | Actual `req.ip` behaviour on Vercel unverifiable read-only; buckets may collapse to shared proxy IPs | `app.ts:1-34`, `ai.rate-limit.ts:9-21`, `vercel.json` |
| KH-POT-07 (LOW) | Paid settle arriving after a terminal FAILED/CANCELLED payment event is silently dropped without review flag | Needs contradictory/out-of-order terminal events for one session (mutually exclusive in Stripe practice) | `payments.stripe.service.ts:308-318` |
| KH-POT-08 (LOW) | Exception inside settle transaction (e.g. corrupt order total at `:270`) aborts → Stripe retries indefinitely | Needs corrupt stored data; pre-transaction checks cover the payment record | `payments.stripe.service.ts:221-235,267-286` |
| KH-POT-09 (LOW) | Unvalidated `window.location.assign(gatewayUrl/url)` targets (client) | Values are server-produced today (our API/Better Auth); unsafe only if that trust changes | `pre-order-form.tsx:122`, `payment-result.tsx:248`, `GoogleLoginButton.tsx:38` |
| KH-POT-10 (LOW) | Duplicate-submit races on minor actions (pay-row, status change, batch-form vs image-upload guard) | Server idempotency (session reuse, conditional updates) bounds impact; client guards are state-only in places | `user/orders/page.tsx:74-84`; `my-batches/page.tsx:198-208`; `batch-form.tsx:102` vs `:339` |

Additional client potentials noted during audit (LOW/INFO, grouped): notification-link `/\` check duplication (`notification-dropdown.tsx:18-20`, server-generated links only); http:// crop images accepted by client validation (`crop-form-dialog.validation.ts:28`) but https-only optimizer (`next.config.ts:39-45`) breaks those surfaces; back-button/BFCache redisplay possible on proxy fail-open paths (no `pageshow` revalidation; `no-store` only on proxy success path `proxy.ts:144-146`); stale `availableKg` snapshot in pre-order form yields generic failure toast (server remains authoritative).

---

## 6. Verified secure / correct (positive evidence)

- **Authentication core:** JWKS verification pins issuer+audience (`verify-token.ts:37-40`), token `email` type-checked (`:42`), user reloaded from DB per request, deleted user → 401 (`:45-48`), role/`isVerified`/super-admin from DB+env never from JWT claims (`:57-62`). Role guards fail closed (`require-role.ts:11-25,32-48,51-72`). Production env validation fails closed on missing/non-HTTPS/mismatched origins (`auth.ts:56-89`). CORS is single-origin credentialed, never wildcard (`app.ts:12-17`).
- **BOLA/ownership (REST):** Buyer orders/receipt/pay, reviews, notifications (5 personal ops), wishlist (5 ops), stats — all scoped by token principal *inside* the Mongo filter → uniform 404 for others' resources. Operator batches/orders: scoped conditional updates. No endpoint reads client-supplied `userId/buyerEmail/operatorEmail/recipientId` for scoping (grep-verified). Literal-segment route ordering correct (`verify-session` before `:paymentId`, `read-all`/`unread-count` before `:id`, `count` before `:batchId`).
- **Mass assignment (REST):** Validators build explicit allowlists; services construct documents/`$set` field-by-field from validated input or DB snapshots (client `role/isVerified/status/price/availableKg/totalAmount/paymentStatus` cannot pass through). Reviews reject unknown fields outright. Sole spread is crops over its validated allowlist (`crops.service.ts:28-32`).
- **Injection resistance:** No user object/array reaches a query; strings type-guarded, enums allowlisted, numbers `Number()`+finite/integer-checked, IDs 24-hex-validated. All `$regex` uses escape user input with length caps (`users.service.ts:14-22`; `batches.service.ts:29-31` etc.). No `$where/$expr/Object.assign/...req.body` sinks (grep-clean).
- **Stripe settle path:** Raw-body signature verification before parsing (`app.ts:24-28`; `payments.stripe.service.ts:682-693` `constructEvent`); `payment_status==="paid"` required; amount (integer paisa, safe-integer, exact 2dp) + currency + session/order binding + in-transaction order-total & buyer match (`:199-286`); single atomic conditional decrement `{status:"open", availableKg:{$gte:qty}}` `$inc −qty` inside `withTransaction` (`:354-362`) — oversell/negative stock impossible *via settle*; idempotency via in-transaction `stripeEventIds` + PENDING→VALID conditional + unique partial indexes (`index-definitions.ts:34-60`). `verify-session` re-fetches from Stripe server-side, enforces buyer ownership (uniform 404), reuses the same finalizer (`:611-660`) — no cross-buyer finalization, no double-finalize with webhook. Browser redirects never confirm payment (client derives state from owner-scoped order/payment lists, `payment-result.tsx:104-131`).
- **Order creation:** Server-computed total, DB snapshots for price/operator, token identity, hardcoded `pending/unpaid`; qty integer + `minOrderKg ≤ qty ≤ availableKg`, open + future-harvest, canonical district (`orders.service.ts:33-101`). Pending orders hold no stock (by design).
- **Data exposure hygiene (mostly):** Reviews strip emails (masked display name); user DTO is an explicit allowlist (`users.controller.ts:15-31`); error handler returns generic envelopes without stacks to clients (`error-handler.ts:15-29`); no token/password/body logging found (server logs full *error objects* on unknown failures — internal only, see KH-POT-08 context; no secret logging observed).
- **Uploads:** Both routes authenticated (batch additionally verified-operator); 5 MB enforced by multer before controllers; memory storage (never disk); ImgBB key in POST body not URL; only boolean "configured" logged (`imgbb.ts:20-23,108-122`).
- **AI:** Login-only (user/operator; guests 401, admins 403); strict validation (extra fields & `system` messages rejected, caps on history/size/`conversationId`); no end-user text in system prompt; DB grounding is structured JSON of enumerated public fields (no emails/orders/payments); provider errors mapped to generic messages; conversation ownership scoped by `{conversationId, userEmail}` with 404 for others'.
- **Client:** JWT memory-only, never `localStorage` (`lib/api/client.ts:31-32`), single refetch-retry on 401 then login redirect with safe `returnTo`; zero `dangerouslySetInnerHTML` in `src/` (grep); `react-markdown` without `rehype-raw`, default URL transform neutralises `javascript:` links; no direct `fetch` in components (all via `lib/api`); no provider secrets in client bundle (only public env names); wrong-role layouts never mount children (`ProtectedRoute.tsx:40-67`); sampled dashboard pages have loading/error/empty states; strong duplicate-submit ref-guards on preorder/pay/deliver/wishlist.
- **Quality gates executed:** server `npm test` **61/61 pass**; server `tsc --noEmit` pass; client `tsc --noEmit` pass; client `eslint` pass; `npm audit` **0 vulnerabilities** in both repos.

---

## 7. OWASP mapping (confirmed findings)

| OWASP category | Findings |
|---|---|
| Broken Access Control / BOLA / Func-Level Authz (API1/API5) | KH-AUD-01, KH-AUD-03 |
| Injection / Mass Assignment | KH-AUD-01 (mass assignment); injection proper: none confirmed |
| Insecure Design / Business Logic | KH-AUD-02, KH-AUD-05, KH-AUD-06, KH-AUD-18, KH-AUD-19, KH-AUD-20 |
| Security Misconfiguration | KH-AUD-10, KH-AUD-15, KH-AUD-17, KH-AUD-21 |
| Unrestricted Resource Consumption (API4) | KH-AUD-04, KH-AUD-11 |
| Authentication Failures | KH-AUD-13 (+KH-POT-04) |
| SSRF-adjacent / Unsafe URL handling | KH-AUD-07, (optimizer `**` noted under KH-POT-01 family — see client potential: `next.config.ts:38-46` any-HTTPS-host image fetch; LOW potential, image responses only) |
| Sensitive Data Exposure | KH-AUD-08, KH-AUD-12, KH-AUD-28 |
| Software/Data Integrity | KH-AUD-09, KH-AUD-27 |

## 8. Fix priority (owner sequencing recommendation)

1. **KH-AUD-01 (CRITICAL)** — strip `role` on `update-user`; staging live test. *Blocks release.*
2. **KH-AUD-02 (HIGH)** — atomic/conditional `availableKg` adjustment on batch edit + concurrency test. *Blocks release (money/stock).*
3. **KH-AUD-05 + KH-AUD-06 (MEDIUM)** — expire sessions on terminal batch transitions; guarded atomic delete; decide auto-refund policy.
4. **KH-AUD-10 (MEDIUM)** — env-driven DB URI/name; stand up isolated staging DB → unblocks all BLOCKED dynamic tests and KH-AUD-01 live proof.
5. **KH-AUD-07, KH-AUD-08** — one-line-class fixes (redirect validation; clear/key AI storage on logout).
6. **KH-AUD-03, KH-AUD-04** — owner decision on unverify semantics; rate limits on uploads/orders/auth-adjacent routes + per-user AI cap.
7. LOW/INFO batch (KH-AUD-11…30), then re-audit potentials KH-POT-01…10 with a live staging environment.

## 9. Areas that could not be verified (explicit)

All live dynamic behaviour: KH-AUD-01 exploitation end-to-end, KH-AUD-02/06 race reproduction, KH-AUD-04 abuse volume, KH-POT-01…10 runtime outcomes, Google OAuth flow, ImgBB acceptance of spoofed files, Groq model behaviour under KH-AUD-09/KH-POT-05, deployed-header/TLS posture (Vercel/edge), and client behaviour in a real browser (responsive layout, BFCache, Enter-key and form flows beyond static reading). Each is marked BLOCKED with reason in `docs/QA-TEST-CASES.md`. Nothing in this report marks untested functionality as passed.
