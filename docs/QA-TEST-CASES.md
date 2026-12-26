# KrishiHaat — SQA Test Cases & Results

| Field | Value |
|---|---|
| Date | 2026-12-26 |
| Companion report | `docs/QA-SECURITY-AUDIT.md` (finding IDs KH-AUD-xx / KH-POT-xx referenced below) |
| Method | Static execution-path verification (route→middleware→controller→validator→service→model), pinned-library source inspection, existing unit suites, lint/typecheck, `npm audit`, and two locally executed proofs (TC-27 URL parse; grep-verified absences). **No live server was started**: the server hardcodes the Atlas host + DB name `KrishiHaat` (`../KrishiHaat-Server/src/config/db.ts:6,41`) with no env override and no local `mongod` exists on this workstation, so any run would have written to the existing real database — prohibited. Live cases are therefore **BLOCKED**, never PASS. |
| Test data | None created (isolation unavailable). Stripe keys present locally are test-mode (`sk_test_…`, boolean/ prefix check only; values never recorded). No provider API was called. |

**Legend:** ✅ Pass (unit/static/executed-locally) · ❌ Fail (finding confirmed, see KH-AUD ref) · ⛔ Blocked (needs isolated staging DB / live provider / browser — reason in Evidence).

### Summary

| Result | Count |
|---|---|
| Pass | 42 |
| Fail | 19 |
| Blocked | 7 |
| **Total** | **68** |

---

## A. Quality gates & dependency health

| TC ID | Feature | Scenario | Test input | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|---|---|
| TC-01 | Server unit suite | Run existing tests | `npm test` (server) | All pass | 61 passed, 0 failed, 0 skipped | ✅ Pass | Test output 2026-12-26 (Stripe helpers, review/wishlist/notification validation, AI intent/service, AI search, indexes) |
| TC-02 | Server types | Typecheck | `npm run typecheck` | No errors | Exit 0, no diagnostics | ✅ Pass | Command output |
| TC-03 | Client types | Typecheck | `npx tsc --noEmit` | No errors | No diagnostics | ✅ Pass | Command output |
| TC-04 | Client lint | ESLint (flat config) | `npm run lint` | No errors | No findings reported | ✅ Pass | Command output |
| TC-05 | Client dependencies | Vulnerability audit | `npm audit` (client) | 0 known vulns | 0 (info/low/moderate/high/critical all 0) | ✅ Pass | Audit JSON metadata |
| TC-06 | Server dependencies | Vulnerability audit | `npm audit` (server) | 0 known vulns | 0 (all severities 0) | ✅ Pass | Audit JSON metadata |
| TC-07 | Test-environment isolation | Verify a separate local test DB is reachable before dynamic testing | Inspect `db.ts`; check for `mongod`/container runtime | Isolated local DB available, prod untouched | **FAIL/BLOCKED:** host+DB hardcoded to Atlas/`KrishiHaat` (`db.ts:6,41`); no `mongod`, no docker/podman on workstation. Any run would hit the real DB. | ⛔ Blocked → KH-AUD-10 | `db.ts:4-6,41` read directly; `which mongod` empty |

## B. Authentication

| TC ID | Feature | Scenario | Test input | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|---|---|
| TC-08 | API authN | No `Authorization` header on protected route | `GET /api/v1/orders/my` without token (static trace) | 401 envelope | 401 — `verifyToken` throws before any DB work | ✅ Pass (static) | `middlewares/verify-token.ts:29-35` |
| TC-09 | API authN | Malformed / expired / wrong-issuer JWT | `Authorization: Bearer garbage` (static trace) | 401, no detail leak | JWKS verify w/ pinned iss+aud (`:37-40`); any failure → generic 401 (`:65-68`) | ✅ Pass (static) | `verify-token.ts:37-68` |
| TC-10 | API authN | Valid JWT for deleted account | JWT whose email has no `users` doc (static trace) | 401 "account no longer exists" | Implemented exactly so | ✅ Pass (static) | `verify-token.ts:45-48` |
| TC-11 | Registration | Self-register requesting `role:"admin"` | Sign-up body role=admin (static trace) | Forced to `user` | Create hook maps non-operator/non-super → `user`, `isVerified:false` | ✅ Pass (static) | `modules/auth/auth.ts:171-187` |
| TC-12 | Registration | Client-sets `isVerified:true` at sign-up | Sign-up with `isVerified` (static trace) | Rejected/ignored, stored `false` | Field `input:false` (`auth.ts:154-159`) + hook forces false on create | ✅ Pass (static) | `auth.ts:154-159,186` |
| TC-13 | **Profile update (CRITICAL)** | Authenticated buyer updates own `role` to `admin` via Better Auth `update-user` | `POST /api/v1/auth/update-user {"role":"admin"}` with own session (chain traced; live run ⛔ by TC-07) | Role unchanged; only super-admin REST path may change roles | **Role accepted & persisted**: `role` declared `input:true` (`auth.ts:144-149`), no `user.update.before` hook exists (grep 0), library `parseUserInput(...,"update")` blocks only `input===false` fields and spreads result into `updateUser(session.user.id,…)` | ❌ **Fail → KH-AUD-01 (CRITICAL)** | App config + `better-auth@1.7.30/dist/api/routes/update-user.mjs:56-62`, `dist/db/schema.mjs:73` (auditor-read) |
| TC-14 | Password policy | Register with 6-char password | `password:"abcdef"` | Rejected under any ≥10-char policy (test documents actual floor) | Accepted policy: `minPasswordLength: 6`, no composition rules | ❌ Fail → KH-AUD-13 | `auth.ts:107-110` |
| TC-15 | Google OAuth | Sign in/up via Google; role defaults; callback origin | Browser OAuth flow | Lands as `user`; prod callback = frontend origin (ADR-014) | Not executable (needs DB + browser + Google console) | ⛔ Blocked (TC-07) | Create-hook path statically covers role default (`auth.ts:171-187`); flow itself untested |
| TC-16 | Session/JWT lifetime | Token after logout; role change propagation | Logout, reuse copied JWT (static trace) | Revoked immediately (ideal) | Role/isVerified/deletion propagate immediately (DB reload), but a copied JWT stays valid ≤15 min post-logout | ❌ Fail (partial) → KH-POT-04 | `auth.ts:127-132`; `verify-token.ts:37-62` |
| TC-17 | Logout (client) | `signOut()` rejects → token cleared? | Force signOut failure (code trace) | Token cleared + routed to login regardless | No `try/catch/finally`: rejection skips `clearApiToken()` and navigation | ❌ Fail → KH-AUD-14 | `AuthNav.tsx:19-24`; `dashboard-shell.tsx:33-38` |
| TC-18 | Rate limiting (auth) | Credential-stuffing burst at sign-in | Repeated failed sign-ins (static/config trace) | App-defined limit | No app `rateLimit` option; relies on library prod default (100/10s memory) — partial only | ❌ Fail → KH-AUD-04 | `auth.ts:92-191` (absence); library default noted |

## C. Authorization & BOLA (wrong-role / wrong-owner)

| TC ID | Feature | Scenario | Test input | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|---|---|
| TC-19 | Role gates | Buyer calls admin crop create | Buyer JWT → `POST /crops` (static) | 403 | `verifyToken+requireAdmin`; DB role `user` → 403 | ✅ Pass (static) | `crops.route.ts:9-15`; `require-role.ts:27-29` |
| TC-20 | Role gates | Operator calls buyer order place; admin calls order place | Operator/admin JWT → `POST /orders` (static) | 403 both | `requireUser` only for role `user` | ✅ Pass (static) | `orders.route.ts:12` |
| TC-21 | BOLA — orders | Buyer A reads buyer B's order / receipt | B's order id with A's JWT (static) | 404 (no existence leak) | Query scoped `{_id, buyerEmail}` → 404; receipt re-validates ownership+paid match | ✅ Pass (static) | `orders.service.ts:127-132,142-172` |
| TC-22 | BOLA — batches | Operator edits another operator's batch | PATCH other's batch id (static) | 403/404, no write | Load → 404 absent / 403 not-owner; write filter also owner-scoped | ✅ Pass (static) | `batches.service.ts:432-439,494-498` |
| TC-23 | BOLA — notifications | Read/mark/delete another user's notification | Other's notification id (static) | 404 | All ops scoped `{_id, recipientId}`; recipient from token only | ✅ Pass (static) | `notifications.service.ts:294-322`; `notifications.controller.ts:16-19` |
| TC-24 | BOLA — wishlist | Remove/status another user's saved batch | Other's (user,batch) pair (static) | 404 | Every query scoped `{userId}` from principal | ✅ Pass (static) | `wishlist.service.ts:47,97-127` |
| TC-25 | BOLA — reviews | Review someone else's / undelivered / unpaid order | orderId of other buyer; rating 5 (static + unit) | 404 / 409 eligibility | Scoped `{_id, buyerEmail}` → 404; delivered+paid required; one-per-order unique index/409 | ✅ Pass (static+unit) | `reviews.service.ts:56-60,190-194`; TC-01 covers validation |
| TC-26 | BOLA — AI conversations | Fetch/delete another user's conversation | Other's `conversationId` (static) | 404 | Scoped `{conversationId, userEmail}`; controller 404 | ✅ Pass (static) | `ai.service.ts:56-58,99-143`; `ai.controller.ts:80-96` |
| TC-27 | **Open redirect** | Signed-in victim opens `/login?returnTo=/\evil.com` | Executed: `new URL("/\\evil.com","https://good.example/login")` | Stay on origin (reject `\`) | **`https://evil.com/`** — `isSafeReturnTo` blocks `//` but not `/\`; proxy redirects off-origin | ❌ **Fail → KH-AUD-07** | `auth-utils.ts:30-32`; `proxy.ts:68-86,122-125`; local node proof |
| TC-28 | ReturnTo same-role | Buyer logs in with `returnTo=/dashboard/admin` | Login form push (static) | Own role home | Form checks only `isSafeReturnTo` (proxy checks role, form doesn't) → Access-Denied dead-end | ❌ Fail → KH-AUD-16 | `LoginForm.tsx:41-44,111`; `proxy.ts:73-80` |
| TC-29 | Unverified operator — create | Unverified operator creates batch / uploads batch image | JWT operator `isVerified:false` → `POST /batches` (static) | 403 | `requireVerifiedOperator` blocks | ✅ Pass (static) | `batches.route.ts:18-31`; `require-role.ts:51-72` |
| TC-30 | Unverified operator — manage | **Unverified** operator edits/dispatches/deletes existing batch; marks deliveries | PATCH/deletes/deliver with `isVerified:false` JWT (static) | 403 (revocation suspends selling) | **Allowed** — those routes use `requireOperator` only; services check ownership, never `isVerified` | ❌ **Fail → KH-AUD-03** | `batches.route.ts:32-34`; `orders.route.ts:28-39`; `batches.service.ts:550-552` |
| TC-31 | Super-admin role change | Non-super admin changes a role; change super-admin; self-change | `PATCH /admin/users/:id/role` negative cases (static) | 403/400 per case | Triple-gated (route + service + target/self/same-role guards), resets `isVerified` | ✅ Pass (static) — REST path only; see TC-13 for bypass | `users.route.ts:17-22`; `users.service.ts:68-88` |
| TC-32 | Operator verify | Admin verifies a non-operator account | `PATCH /admin/users/:id/verify` on buyer (static) | 400 | Service operator-only else 400; `$set` only `isVerified` | ✅ Pass (static) | `users.service.ts:44-52` |
| TC-33 | Proxy fail-open | Dashboard hit with no cookie / auth lookup down / 401-from-get-session | Code trace of `proxy.ts` branches | Fail closed or explicit logged-out handling | 4 branches return `next()` (shell served; `ProtectedRoute`+API still gate data); prod missing-config only warns | ❌ Fail (UX) → KH-AUD-15 | `proxy.ts:30-34,42,50,55-60,100-107` |

## D. Input validation, injection, mass assignment

| TC ID | Feature | Scenario | Test input | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|---|---|
| TC-34 | NoSQL injection | Search/params as objects: `{"search":{"$gt":""}}`, `{"$regex":".*"}` | JSON bodies/query (static) | Rejected/coerced safely, never reaches query as operator | `typeof==="string"` guards + enum allowlists + 24-hex IDs; regex inputs escaped + length-capped. No `$where/$expr` sinks | ✅ Pass (static) | `batches.service.ts:29-31,159`; `users.service.ts:14-22`; grep-clean |
| TC-35 | Mass assignment — orders | Client sends `totalAmount:1, pricePerKg:1, status:"confirmed", paymentStatus:"paid"` | Extra fields in `POST /orders` (static) | Ignored; server recomputes | Validator returns only `{batchId,quantityKg,buyerPhone,deliveryDistrict,deliveryAddress}`; totals/snapshots server-side | ✅ Pass (static) | `orders.validation.ts:62-72`; `orders.service.ts:56-83` |
| TC-36 | Mass assignment — batches | Client sends `availableKg`, `status`, `operatorEmail`, `category` | Extra fields in `POST /batches` (static) | Ignored/rejected | Allowlist builder; `category` explicitly rejected; snapshots from token/DB | ✅ Pass (static) | `batches.validation.ts:142-145`; `batches.service.ts:74-93` |
| TC-37 | Mass assignment — reviews | Extra identity fields (`buyerEmail`, `farmName`) + rating 0/6/3.5, short comment | Review bodies (unit suite exists) | 400 field errors | Unknown fields rejected; rating strict int 1–5; comment trimmed 10–500 | ✅ Pass (unit TC-01) | `reviews.validation.ts:32-36`; unit tests pass |
| TC-38 | Quantity boundaries | qty = 0, −1, 2.5, "abc", <minOrderKg, >availableKg, =availableKg | Boundary set vs order validation (static) | 400 except exact-available (accepted) | Positive-integer + min/available checks server-side (`orders.service.ts:47-54`); note lenient `Number()` coercion accepts `"10"`/`true`→1 (strictness inconsistency, bounds still enforced) | ✅ Pass (static, w/ note) | `orders.validation.ts:34-37`; `batches.validation.ts:25-28` note |
| TC-39 | Pagination bounds | `limit=100000`; `page=999999999` on batches | Query params (static) | Capped/rejected both | `limit` max 60 ✅; **`page` uncapped** → huge `$skip`; several lists unbounded entirely | ❌ Fail → KH-AUD-11 | `batches.validation.ts:154-155,220-221`; `batches.service.ts:188,396` |
| TC-40 | District validation | Delivery district `"Dhaka "` / `"FakeDistrict"` / farm district invalid | Order/batch bodies (static) | 400 unless canonical 64 | Allowlist enforced both sides | ✅ Pass (static) | `orders.validation.ts:43-47`; batches validation + `constants/districts.ts` |

## E. Orders, batches, stock (business logic)

| TC ID | Feature | Scenario | Test input | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|---|---|
| TC-41 | Batch create rules | Past harvest date; inactive crop; `minOrderKg>totalKg`; non-integer kg | Create bodies (static) | 400 each | Future-date, active-crop, positivity/integer, min≤total all enforced; `availableKg=totalKg`, `status=open` | ✅ Pass (static) | `batches.service.ts:62-93`; `batches.validation.ts:98-132` |
| TC-42 | Batch edit — stock race | Edit `totalKg` concurrently with a settle decrementing `availableKg` | Interleaving trace (static) | Edit revalidates or loses safely; never resurrects sold kg | **Resurrection:** snapshot math (`:460-467`) + write filtered only `{_id,operatorEmail,status}` (`:494-498`) after awaited crop lookup | ❌ **Fail → KH-AUD-02 (HIGH)** | `batches.service.ts:432,460-480,494-498` (auditor-read) |
| TC-43 | Batch edit — min order | Patch `totalKg` below existing `minOrderKg` (sold=0) | `{totalKg:40}` on total100/min50 (static) | 400 | Passes → permanently unsellable batch (`min≤qty≤availableKg` unsatisfiable) | ❌ Fail → KH-AUD-20 | `batches.service.ts:459-488`; `batches.validation.ts:134-140` |
| TC-44 | Batch lifecycle | Illegal transitions: `open→delivered` direct, edit non-open, dispatch w/o paid order | Status bodies (static) | 409/400 | Only `dispatched\|cancelled` from `open`; dispatch needs ≥1 paid eligible order; edit open-only (rechecked in write filter) | ✅ Pass (static) | `batches.service.ts:434-439,538-593` |
| TC-45 | Batch cancel cascade | Cancel batch with confirmed paid orders | Operator status=cancelled (static) | Orders `cancelled/refund_pending`; atomic | Cascade correct but **non-atomic** (batch commits, then separate `updateMany`) | ❌ Fail (partial) → KH-POT-02 | `batches.service.ts:584-593,618-624` |
| TC-46 | Batch delete guard | Delete batch with confirmed orders; TOCTOU with concurrent settle | Delete call racing settle (static) | 409 always; never delete paid batch | **Race:** check (`:517-521`) and delete (`:523-526`) non-atomic → confirmed order can land between | ❌ Fail → KH-AUD-06 | `batches.service.ts:517-526` |
| TC-47 | Duplicate pending orders | Double-submit/ replay `POST /orders` same buyer+batch | Repeated create (static) | Idempotent single pending (ideal) | Multiple pendings+sessions created; no idempotency key/dedupe (no oversell — pending holds no stock) | ❌ Fail → KH-AUD-19 | `orders.service.ts:33-101`; index only unique `tranId` |
| TC-48 | Crop delete-in-use | Admin deletes crop referenced by a batch | `DELETE /crops/:id` used crop (static) | 409 | Blocked 409 if any batch references it | ✅ Pass (static) | `crops.service.ts:66-74` |
| TC-49 | Concurrent last-kg purchase | Two buyers settle qty=availableKg simultaneously | Live concurrency (needs DB+Stripe test) | Exactly one VALID; loser refunded cleanly | Oversell/negative stock impossible (atomic decrement ✅) but loser → `refund_pending`, **no auto-refund** | ⛔ Blocked (live) / ❌ Fail (refund half) → KH-AUD-05 | `payments.stripe.service.ts:354-382`; no `refunds.create` (grep) |

## F. Payments (Stripe)

| TC ID | Feature | Scenario | Test input | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|---|---|
| TC-50 | Webhook signature | Forged/bad `Stripe-Signature`; non-raw body | Unit-level + code trace | Reject, no state change | `constructEvent(rawBody, sig, secret)` on Buffer before JSON (`app.ts:24-28`); unit test "verifies raw-body signature" passes; missing secret → 503 | ✅ Pass (unit+static) | `payments.stripe.service.ts:682-693`; `stripe.config.ts:16-22`; TC-01 |
| TC-51 | Webhook amount/currency | Session `amount_total` ≠ order total; currency ≠ bdt; wrong buyer/order binding | Tampered session/metadata (static) | Not VALID; flagged `stripeReviewRequired` | Safe-integer paisa equality + currency + metadata/client_reference + in-txn order-total & buyer match all required pre-VALID-commit | ✅ Pass (static) | `payments.stripe.service.ts:199-235,269-286` |
| TC-52 | Webhook idempotency | Same event delivered twice; webhook + verify-session race | Duplicate event IDs (static/index) | Applied once | In-txn `stripeEventIds` check + PENDING→VALID conditional + unique partial indexes; notifications post-commit deduped | ✅ Pass (static) | `:254-260,288-333,403-430`; `index-definitions.ts:34-60` |
| TC-53 | Verify-session ownership | Buyer B verifies buyer A's `session_id` | A's session id with B's JWT (static) | 404, no finalization | Server re-fetch from Stripe + `buyerEmail` match → uniform 404; same finalizer on success | ✅ Pass (static) | `payments.stripe.service.ts:611-660` |
| TC-54 | Redirect trust | Browser lands on `/payment/success` (no webhook yet); attacker fakes success params | Success page behaviour (code trace) | Display derives from server state only; "processing" until paid | Page reads owner-scoped orders/payments; paid copy only when `paymentStatus==="paid"`; bounded polling + manual verify | ✅ Pass (static) | `payment-result.tsx:104-131,139,153-237,323-340` |
| TC-55 | Refund on unfulfillable | Paid order loses stock race / batch cancelled after checkout opened | Live Stripe test-mode flow | Auto-refund (or session expired pre-charge) | **Manual only:** `refund_pending`, no `refunds.create`, no `sessions.expire` anywhere; open sessions stay payable after cancel/delete/dispatch | ❌ Fail → KH-AUD-05 | Grep 0 matches; `batches.service.ts:517-540,618-624` |
| TC-56 | Revenue accuracy | Admin/operator revenue with a `refund_pending` VALID payment | Aggregation trace (static) | Excludes refund-pending | Sums **all** `VALID` incl. refund-pending/review-flagged → overstated | ❌ Fail → KH-AUD-18 | `payments.service.ts:40-50,67-71`; settle `:320-333` |
| TC-57 | Live checkout E2E | Real test-mode Checkout → webhook → stock decrement exactly once | Stripe test card via hosted page | VALID + confirmed + stock −qty once | Requires isolated DB (TC-07) — test-mode keys present but unused | ⛔ Blocked (TC-07) | Key presence boolean-checked only |
| TC-58 | Refund/dispute sync | Manual refund in Stripe dashboard | Dashboard refund (no live run) | Payment/order sync to refunded state | No `charge.refunded`/dispute handling; unknown events ack-ignored | ⛔ Blocked → KH-POT-03 | `payments.stripe.service.ts:700-730` |

## G. Wishlist, notifications, reviews, AI, uploads

| TC ID | Feature | Scenario | Test input | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|---|---|
| TC-59 | Wishlist duplicates | Save same batch twice; save then batch deleted | POST ×2; list after delete (static) | Idempotent; deleted resolves unavailable | Idempotent via unique `{userId,batchId}`; deleted batch resolves `batch:null` in list (ADR-017 design) | ✅ Pass (static) | `wishlist.service.ts:47-127`; `index-definitions.ts:121-124` |
| TC-60 | Notifications | Other-user read/delete; read-all scoping; duplicate event delivery | Other's id; repeated trigger (static) | 404 others'; own read-all only; deduped | All scoped by token recipient; internal `dedupeKey` unique index suppresses duplicates; no client create endpoint exists | ✅ Pass (static) | `notifications.service.ts:294-322`; `index-definitions.ts:105-109` |
| TC-61 | Reviews — averages | Farm/batch average rating with 0 / N reviews | Aggregation trace (static) | Derived from reviews, masked public DTO | Aggregated from `reviews` by operator/batch; public DTO strips emails, masked display name | ✅ Pass (static) | `reviews.service.ts:41-50`; batches DTO derived fields |
| TC-62 | AI — forged history | Fabricate assistant turns claiming verified price/stock | History with invented `assistant` messages (static) | Server rejects or ignores client assistant turns as ground truth | **Accepted, persisted, forwarded to Groq**; only last-message-user enforced | ❌ Fail → KH-AUD-09 | `ai.validation.ts:69-94`; `ai.service.ts:62-86,732-735` |
| TC-63 | AI — error/data leakage | Provider failure; prompt asking for users/orders/payments/secrets | Groq-error path + grounding trace (static) | Generic error; no sensitive data sent/returned | Errors mapped to generic 502/fallback (status/name only in logs); grounding = enumerated public batch fields only; search = open+in-stock, limit 5 | ✅ Pass (static) | `ai.service.ts:205-248,743-755`; `ai.system-prompt.ts:38-40` |
| TC-64 | AI — rate limit | 21st chat request within one minute (per IP); multi-account burst | Live burst (needs server+DB) | 429 at limit; per-user cap preferred | Per-IP 20/min limiter exists in code; **no per-user cap**; live burst ⛔; proxy-IP identity unverified | ⛔ Blocked → KH-AUD-04 / KH-POT-06 | `ai.rate-limit.ts:9-21`; `ai.route.ts:11-13` |
| TC-65 | Uploads — size/auth | 6 MB file; unauthenticated upload; unverified-operator batch upload | Oversize + no-token + unverified (static) | 413/400; 401; 403 | Multer 5 MB limit before controller (400 envelope mapping); both routes authenticated, batch route verified-only | ✅ Pass (static) | `utils/imgbb.ts:26-55`; `users.route.ts:25-30`; `batches.route.ts:25-31` |
| TC-66 | Uploads — MIME spoof | `.png` extension with script/HTML bytes, declared `image/png` | Spoofed file (needs live auth+DB+ImgBB) | Rejected by content sniffing | **No magic-byte check in code** (`fileFilter` trusts declared mimetype); ImgBB acceptance unverified — file never served by this app | ⛔ Blocked → KH-POT-01 | `utils/imgbb.ts:29-35,118-136` |

## H. Frontend functional & XSS

| TC ID | Feature | Scenario | Test input | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|---|---|
| TC-67 | XSS surface | `dangerouslySetInnerHTML` anywhere; raw HTML in AI markdown; `javascript:` links from LLM output | Grep `src/`; `KrishiAiMarkdown` config (static) | None / stripped | Zero `dangerouslySetInnerHTML` hits; markdown = remark-gfm only (no rehype-raw), default URL transform allowlists protocols; user text rendered as React text | ✅ Pass (static) | Grep 0 hits; `KrishiAiMarkdown.tsx:17-19,74-84` |
| TC-68 | Auth-form & dashboard functional defects | Enter submits login; registration image kept; crop picker shows crop name; admin error≠empty | Code trace (no browser run) | Submit on Enter; image uploaded or control absent; crop **name** labels; explicit error+retry | Enter dead (onClick-only, no `<form>`); image collected then silently dropped; picker labels **category**; admin recent-users failure renders as empty | ❌ Fail → KH-AUD-22/23/24 | `LoginForm.tsx:146-148`; `RegisterForm.tsx:82-92,144-152`; `batch-form.tsx:172-175`; `admin/page.tsx:99-101` |

---

## Coverage notes and explicitly untested areas

- **No live API/browser/provider test was executed** (TC-07 isolation blocker). Every ✅ above is unit-test, static-trace, grep, or locally-executed proof — none is a live end-to-end pass. TCs marked Fail rest on complete static chains (TC-13 additionally on pinned-library source) and should be re-run live in staging after fixes.
- Untested dynamically: Google OAuth (TC-15), live Stripe checkout/webhook (TC-49/57/58), AI model behaviour and rate-limit bursts (TC-64), ImgBB spoof acceptance (TC-66), responsive layout, BFCache behaviour, and all timing/race reproductions (TC-42/46/49).
- Client has **no automated test suite** (0 test files) — all client results are static. Server unit coverage exists for validators/Stripe helpers/AI parsing/indexes only (61 tests, TC-01); services/controllers/routes have no integration tests.