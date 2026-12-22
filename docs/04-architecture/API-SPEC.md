# API Specification — KrishiHaat (Proposed REST API)

| Field | Value |
|---|---|
| Base | `/api/v1` **[Owner decision 2026-12-17, closes SRS OD-1]** — versioned prefix used everywhere (client, callbacks, docs); matches the existing server scaffold mount (`app.ts` `/api/v1`), so **no mount change needed**. BetterAuth handler mounts at `/api/v1/auth` (explicit `basePath`, AUTHENTICATION.md). |
| Style | REST/JSON. Envelope + status conventions in §2. Auth column: `Public` / `JWT+user` / `JWT+operator` / `JWT+admin` / callbacks (no JWT, validated by provider data). |
| Trace | SRS FR-008…080, FR-067…073; acceptance AC-011/012/035…052/064/065 |

## 1. Conventions

- **Envelope (D-API-2):** success → `{ "success": true, "message": "...", "data": {...} }`; error → `{ "success": false, "message": "...", "errors"?: {field: msg} }`. Lists: `data` carries the payload object (e.g. pagination §4.1).
- **Status codes (D-API-3):** 200 ok · 201 created · 400 validation/illegal transition · 401 missing/invalid JWT · 403 wrong role / unverified operator / not owner · 404 missing resource · 409 uniqueness/state conflict · 502 upstream (Stripe/Groq) failure mapped to friendly error · 503 required live service unavailable.
- **Auth:** protected = `Authorization: Bearer <JWT>` (15-min, JWKS-verified) **in addition to** the BetterAuth session cookie held by the browser. Role check loads the user by token email (AUTHENTICATION/AUTHORIZATION docs).
- **IDs:** Mongo ObjectId hex strings in paths. Money: number BDT (2dp server-side). Dates: ISO 8601.
- **Pagination/search params** apply to `GET /api/v1/batches` and bounded `GET /api/v1/reviews/batch/:batchId` pages.

## 2. Health

| Method & URL | Purpose | Auth | Request | Response | Validation | Errors |
|---|---|---|---|---|---|---|
| `GET /api/v1/health` | Liveness/readiness probe (deploy smoke AC-071) | Public | — | `200 {success:true,data:{status:"ok"}}` | — | 500 if DB down (via error handler) |

## 3. Authentication (BetterAuth-owned — mount, don't reimplement)

Mounted handler: `auth.handler` at **`/api/v1/auth/*`** (Express: `app.all("/api/v1/auth/*", …)` style per installed BetterAuth version — confirm mount syntax against installed docs at build). Key routes the client uses:

| Method & URL | Purpose | Auth | Request | Response | Validation / Errors |
|---|---|---|---|---|---|
| `POST /api/v1/auth/sign-up/email` | Register (email/password) | Public | `{name,email,password,phone,district,address?,role?,farmName?}` — role/isVerified sanitised by hook (§AUTH doc) | 200/201 `{user, token?}` + session cookie (per BetterAuth defaults) | Password rule FR-044: **400**; duplicate email: **400/409** per auth lib; role ∉ {user,operator} ⇒ stored `user` |
| `POST /api/v1/auth/sign-in/email` | Login | Public | `{email,password}` | session cookie; generic failure message on bad credentials | **401**-style auth error from lib → client toast (generic text) |
| `POST /api/v1/auth/sign-in/social` | Start Google OAuth | Public | `{provider:"google", callbackURL, errorCallbackURL}` | Provider authorization URL; browser redirects to Google | Requires both server OAuth credentials; browser request is same-origin in production and proxied to Express |
| `GET /api/v1/auth/callback/google` | Google OAuth callback | Google/provider | Google authorization code + state | Validated by BetterAuth; creates/updates the user and session, then redirects to `callbackURL` | Redirect URI must match `<BETTER_AUTH_URL>/api/v1/auth/callback/google` (frontend origin in production); callback is proxied to Express with the first-party state cookie |
| `POST /api/v1/auth/sign-out` | Logout | Session | — | Revokes/ends session per lib | — |
| `GET /api/v1/auth/get-session` | Client session bootstrap/guards | Session cookie | — | `{user{…,role,isVerified,farmName}, session}` or null | Stale-cookie reload safety = AC-010 |
| `GET /api/v1/auth/token` | Issue JWT for API calls (**JWT plugin**) | Session (Bearer session token per plugin docs) | — | `{token}` (15-min expiry) | 401 when unauthenticated |
| `GET /api/v1/auth/jwks` | JWKS discovery for `verifyToken` | Public (keys only) | — | `{keys:[{kid,kty,crv,x,…}]}` | Cacheable; refetch on unknown `kid` |
| `POST /api/v1/auth/update-user` *(if used for profile name/image)* | Profile name/image updates | Session/JWT-user | `{name?, image?}` | Updated user | **Decision:** profile writes go through `PATCH /api/v1/users/me` (§5) as the single path; use lib endpoint only if build adopts it consistently — do not split profile writes across both. |

*Exact sub-paths/payloads of BetterAuth endpoints are library-defined — implement against the **installed version's** docs (F-21, Register drift warning), not this table's paraphrase.*

## 4. Public Catalog

### 4.1 Batches (browse) — Challenge 1+3

| Method & URL | Purpose | Auth | Request | Response | Validation | Errors |
|---|---|---|---|---|---|---|
| `GET /api/v1/batches?search=&category=&district=&sort=&availableOnly=&page=&limit=` | Public list of **open** batches only (aggregation `$match → $sort → $facet`) | Public | Query: `search` (title/crop/farm substring), `category` (6-enum), `district` (64-list), `sort` ∈ `price-asc\|price-desc\|harvest-asc` (default newest), `availableOnly` ∈ `true\|false` (optional, default false; true adds `availableKg > 0` server-side), `page` ≥1 (default 1), `limit` 1–60 (default **9**) | `200 data:{batches:[…], total, page, limit, totalPages, hasNextPage, hasPrevPage}` — public batch shape includes `averageRating` and `totalReviews`; farms without reviews return `0,0` | Invalid enum/sort/page<1/limit out of range or malformed/non-scalar `availableOnly` ⇒ **400** with per-field `errors`; unknown params ignored; search is regex-escaped; existing filtering/count/pagination is unchanged | 500 via handler |
| `GET /api/v1/batches/:id` | Batch details | Public | Path id | `200 data:{…batch, description, cropId, averageRating, totalReviews}` (non-open batches remain readable with their status; only `open` is listed) | Malformed ObjectId ⇒ 404 | **404** unknown id |

### 4.2 Crops (public read)

| Method & URL | Purpose | Auth | Request | Response | Validation | Errors |
|---|---|---|---|---|---|---|
| `GET /api/v1/crops` | Active crops for dropdowns/browse filters | Public | — | `200 data:[{ _id,name,category,image,season,description }]` (isActive=true only) | — | — |

## 5. User (Buyer) Endpoints — `JWT + user`

| Method & URL | Purpose | Role | Request | Response | Validation | Errors |
|---|---|---|---|---|---|---|
| `PATCH /api/v1/users/me` | Update own profile (name, photo, phone, district, address; farmName operator-only field ignored for buyers) | user (any authenticated role may use for own profile — mount with `verifyToken` + self-service; see AUTHORIZATION §3 note) | JSON subset of editable fields | `200 data:{user}` fresh (navbar sync AC-015) | district ∈ 64 (**400**); email/role in payload ignored | 401/403 per middleware |
| `POST /api/v1/orders` | Create pre-order and initiate Stripe Checkout | user | `{batchId, quantityKg, buyerPhone, deliveryDistrict, deliveryAddress}` — no amount or buyer identity trusted | `201 data:{order, gatewayUrl, sessionId}` → caller redirects | Server computes BDT amount and creates a hosted Checkout Session; gateway failure leaves the order pending/unpaid for retry | 401 · 403 · 404 · 400 · 502/503 |
| `POST /api/v1/orders/:id/pay` | Re-initiate Stripe Checkout for an existing pending order | user | ObjectId path; no amount or buyer identity | `200 data:{gatewayUrl, sessionId}` | Token email must own the pending/unpaid order; an open Stripe session is reused | 401 · 404 · 409 · 502/503 |
| `GET /api/v1/orders/my?status=` | My orders (tracking) | user | Query `status` ∈ order enum (optional) | `200 data:[order…]` scoped `buyerEmail=token email`, with a `reviewed` boolean per order | Invalid status ⇒ 400 | 401 |
| `GET /api/v1/orders/:orderId/receipt` | Payment receipt for one own paid order | user | ObjectId path | `200 data:{receiptNumber, orderId, orderDate, paymentDate, paymentStatus:"paid", paymentMethod, transactionId, buyer, delivery, farmName, batchTitle, items:[{productName,quantity,unit,unitPrice,subtotal}], subtotal, deliveryCharge, totalAmount, currency}` | Order must exist, be owned by the token buyer, and be paid with a `VALID` Stripe payment matching tranId/amount/currency; otherwise 409. Missing or not-owned ⇒ 404. | 401 · 404 · 409 |
| `POST /api/v1/reviews` | Submit one verified-purchase review | user | `{orderId, rating, comment}` only; rating integer 1–5; trimmed comment 10–500 chars | `201 data:{_id,rating,comment,reviewerDisplayName,verifiedPurchase,createdAt}`; batch/farm/buyer fields derived from the own saved order | Order must be own, `delivered`, and `paid`; unknown fields ⇒ 400; not eligible or already reviewed ⇒ 409; unknown/unowned order ⇒ 404 | 401 · 403 · 404 · 400 · 409 |
| `GET /api/v1/reviews/batch/:batchId?page=&limit=` | Public verified-purchase reviews for a batch | Public | Page ≥1 (default 1), limit 1–20 (default 5) | `200 data:{reviews:[{_id,rating,comment,reviewerDisplayName,verifiedPurchase,createdAt}],total,page,limit,totalPages,hasNextPage}` newest first; no buyer email/full name | Malformed/unknown batch ⇒ 404; invalid pagination ⇒ 400 | 400 · 404 · 500 |
| `GET /api/v1/payments/my` | My payment history | user | — | `200 data:[payment…]` scoped by buyerEmail; may include Stripe PENDING attempts | — | 401 |
| `POST /api/v1/ai/chat` | Krishi AI assistant (Groq, ADR-006/007) | **JWT + user\|operator (login-only)** by owner decision — supersedes ADR-006 guest access; per-IP rate-limited (20/min → envelope 429) | `{conversationId: string(1..64), messages: [{role: "user"\|"assistant", content: string(1..2000)}]}` (1–50 items, last = user; client `system` role and unknown fields ⇒ 400; server owns the system prompt) | `200 data:{reply, intent, batches, crops?, suggestions?, totalAvailableKg?}` where `intent` is one of `product_search`, `crop_search`, `farm_search`, `marketplace_discovery`, `general_agriculture`, `platform_help`, `general_conversation`, `identity`, `unclear`; `batches` is a bounded array (≤5) of public batch-card fields (empty for general/platform/no-match), `crops` carries live crop summaries for `crop_search`/`marketplace_discovery`, `suggestions` carries intent-dependent clickable follow-up prompts, and `totalAvailableKg` is the summed available kg across all matches for quantity questions. Marketplace requests are parsed and filtered server-side against `status:'open'` and `availableKg>0` before Groq receives only matching results as JSON; identity, conversation, platform and unclear turns are answered by Groq without a DB query, with deterministic fallbacks only if Groq fails. The exchange, intent, and batch snapshots are persisted under the token email (best-effort). A product match still returns real batches with a deterministic reply if Groq fails; no match is answered without Groq. | Empty/oversize/invalid ⇒ 400; Mongo search failure ⇒ 503 and no model call; provider failure on general questions ⇒ friendly 502 (product search uses grounded fallback); rate limit ⇒ 429 | 401 · 403 (admin) · 400 · 429 · 502 · 503 |
| `GET /api/v1/ai/conversations` | Saved Krishi AI history (own) | JWT + user\|operator | — | `200 data:[{conversationId, title, updatedAt, messages:[{role, content, createdAt, intent?, batches?}]}]` newest first, ≤20; existing messages without batch snapshots remain valid | — | 401 · 403 |
| `GET /api/v1/ai/conversations/:id` | One saved conversation (own) | JWT + user\|operator | Path `:id` = client conversationId | `200 data:{conversationId, title, updatedAt, messages}` | — | 401 · 403 · 404 (missing or not owned) |
| `DELETE /api/v1/ai/conversations/:id` | Delete saved conversation (own) | JWT + user\|operator | Path `:id` = client conversationId | `200 data:{deleted:true}` | — | 401 · 403 · 404 (missing or not owned) |

## 6. Operator Endpoints — `JWT + operator (+ isVerified for writes)`

| Method & URL | Purpose | Role | Request | Response | Validation | Errors |
|---|---|---|---|---|---|---|
| `POST /api/v1/batches` | Create batch | operator + **verified** | `{cropId,title,description,image,district,harvestDate,totalKg,pricePerKg,minOrderKg,deliveryCharge}` | `201 data:{batch}` (`open`, snapshots server-filled) | Crop exists ∧ active (**400**); future date; numerics >0; district ∈ 64 ⇒ 400 | 401 · 403 wrong role / unverified · 404 crop |
| `GET /api/v1/operator/batches` | My batches | operator | Query: `search`, `status` (`open\|dispatched\|delivered\|cancelled`), `category` (six crop categories), `page` (default 1), `limit` (1–60, default 9), `sortBy` (`createdAt\|harvestDate\|pricePerKg\|title`, default `createdAt`), `sortOrder` (`asc\|desc`, default `desc`) | `200 data:{batches:[…],total,page,limit,totalPages,hasNextPage,hasPrevPage}` scoped to `operatorEmail=token`; search applies to title/cropName/farmName; filters are applied before pagination | Unknown status/category/sort field/order or invalid page/limit ⇒ 400 field errors; search is trimmed/capped/regex-escaped | 401/403 |
| `PATCH /api/v1/batches/:id` | Edit batch | operator (owner) | Subset of create fields | `200 data:{batch}` | Only `open` (**409** otherwise **[D]**); `totalKg ≥ sold` (**400**); crop active if changed | 403 not-owner · 404 · 409 not-open · 400 |
| `DELETE /api/v1/batches/:id` | Delete batch | operator (owner) | — | `200 data:{deleted:true}` | Zero confirmed orders (**409**) | 403 · 404 · 409 |
| `PATCH /api/v1/batches/:id/status` | Transition batch | operator (owner) | `{status:'dispatched'\|'cancelled'}` | `200 data:{batch}` | Legal edge only (open→dispatched, open→cancelled) ⇒ **409** illegal. Dispatch requires ≥1 paid undelivered order (else 409 "No orders available for dispatch.") and changes **only the batch** — orders are delivered individually (below). Cancel still cascades `confirmed→cancelled/refund_pending`. The former `dispatched→delivered` batch cascade is retired (owner direction, 20 Dec 2026; `delivered` batch status is legacy-only) | 403 · 404 · 400 bad enum · 409 illegal edge / no eligible orders |
| `PATCH /api/v1/orders/:id/deliver` | Deliver one order | operator (batch owner) | ObjectId path; no body | `200 data:{order…}` | Batch must be `dispatched` (409) and owned by the token operator (403); order must be paid ∧ `confirmed`/`dispatched` (legacy) — already-delivered/ineligible ⇒ 409. Conditional update touches only this order | 401 · 403 · 404 · 409 |
| `PATCH /api/v1/orders/deliver-all` | Deliver all eligible orders of one harvest (explicit bulk) | operator (batch owner) | `{batchId}` | `200 data:{batchId, updatedCount}` | Same ownership/dispatched/eligibility filters as single delivery, scoped to the one batch; no order IDs accepted from the client | 401 · 403 · 404 · 400 · 409 |
| `GET /api/v1/batches/:id/orders` | Buyer list for my batch (+ delivery management) | operator (owner) | — | `200 data:{batchStatus, summary:{totalOrders,kgSold,kgLeft,revenue}, orders:[…]}` | `batchStatus` gates per-order delivery actions in the UI | 403 not-owner · 404 |
| `GET /api/v1/operator/stats` | Operator overview (aggregation) | operator | — | `200 data:{totalBatches,openBatches,totalKgSold,totalRevenue}` | VALID-only revenue (FR-041) | 401/403 |

## 7. Admin Endpoints — `JWT + admin`

| Method & URL | Purpose | Role | Request | Response | Validation | Errors |
|---|---|---|---|---|---|---|
| `GET /api/v1/admin/crops` | All crops incl. inactive (admin table) | admin | — | `200 data:[crop…]` | — | 403 |
| `POST /api/v1/crops` | Create crop | admin | `{name,category,image,season,description,isActive?}` | `201 data:{crop}` | category ∈ enum; name unique ⇒ **409** | 403 · 400 · 409 |
| `PATCH /api/v1/crops/:id` | Edit crop / activate-deactivate (`isActive`) | admin | Subset incl. `isActive` | `200 data:{crop}` | Name uniqueness if renamed ⇒ 409 | 403 · 404 · 409 |
| `DELETE /api/v1/crops/:id` | Delete crop | admin | — | `200 data:{deleted:true}` | No referencing batch ⇒ **409** (deactivate instead, BR-029) | 403 · 404 · 409 |
| `GET /api/v1/admin/users?search=&role=&sortBy=&sortOrder=` | User management list | admin | `search` matches name/email (optional, trimmed, ≤120 chars); `role` ∈ enum (optional); `sortBy` = `name\|createdAt` (default `createdAt`); `sortOrder` = `asc\|desc` (default name→asc, joined date→desc). | `200 data:{users:[{id,name,email,image,role,isSuperAdmin,district,farmName,isVerified,createdAt}], currentUserIsSuperAdmin}` (never password hashes); filtering and sorting happen in MongoDB | Invalid role/sort values, repeated non-scalar parameters, or search over 120 chars ⇒ 400 field errors; search is escaped before case-insensitive regex matching | 403 |
| `PATCH /api/v1/admin/users/:id/verify` | Verify/unverify operator | admin | `{isVerified: boolean}` (target must be operator) | `200 data:{user}` | Non-operator target ⇒ **400** **[D]** | 403 · 404 · 400 |
| `PATCH /api/v1/admin/users/:id/role` | Change account role — **super admin only** (ADR-005) | super admin | `{role ∈ user/operator/admin}` | `200 data:{user}`; `isVerified` reset to `false` | Super-admin target ⇒ **403**; self-change/same-role ⇒ **400** | 401 · 403 · 404 · 400 |
| `GET /api/v1/admin/batches?status=` | All batches (read-only) | admin | Query `status` enum (optional) | `200 data:[…]` all operators | Invalid status ⇒ 400 | 403 |
| `GET /api/v1/admin/payments?status=` | All transactions | admin | Query `status` ∈ PENDING/VALID/FAILED/CANCELLED | `200 data:{payments:[…], totalValidRevenue}` | — | 403 |
| `GET /api/v1/admin/stats` | Platform overview (aggregation) | admin | — | `200 data:{totalUsers,totalOperators,pendingOperators,totalBatches,totalRevenue}` | pending = operators ∧ !isVerified | 403 |
| `GET /api/v1/admin/revenue-chart` | Chart series (revenue by crop category) **[endpoint design D-API-7]** | admin | — | `200 data:[{category,revenue,orders}]` from `$group` pipeline | — | 403 |

## 8. Stripe Payment Endpoints

| Method & URL | Purpose | Auth | Request | Response | Validation / Errors |
|---|---|---|---|---|---|
| `GET /api/v1/payments/:paymentId` | Read own payment attempt | JWT + user | ObjectId path | `200 data:{payment…}` scoped by buyerEmail | Other buyers' payments are indistinguishable from missing | 401 · 404 |
| `GET /api/v1/payments/verify-session?session_id=cs_…` | Verify a returned Checkout Session (success-page fallback when the webhook is delayed/absent) | JWT + user | `session_id` query (shape-validated `cs_test_/cs_live_…`) | `200 data:{status:"paid"\|"pending"\|"failed"\|"expired", paymentId, orderId, tranId, amount, currency}` | Server re-retrieves the session from Stripe, resolves the payment by session ID, enforces buyer ownership (404 otherwise), and — when `payment_status=paid` — runs the **same idempotent finalizer as the webhook** (synthetic `verify:{sessionId}` event ID; amount/currency/metadata re-checked). Expired sessions run the terminal-cancel finalizer; unpaid changes nothing. Browser-supplied amounts are never trusted | 401 · 404 unknown/not-owned session · 502 Stripe unreachable |
| `POST /api/v1/payments/webhook` | Stripe event notification | None — Stripe signature required | Raw `application/json` body + `Stripe-Signature` | `200 {success:true,data:{received:true}}` after verified processing | Verify signature on raw bytes. Only paid Checkout Sessions with matching order, BDT currency, amount, and metadata can update payment/order/stock. Event IDs are deduplicated transactionally | 400 missing/invalid signature · 503 missing Stripe config · 500 retryable DB failure |

Stripe event subscriptions: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, and `payment_intent.payment_failed`. A failed PaymentIntent is recorded but does not close an open Checkout Session; async failure or expiration makes the order terminal. A browser redirect never confirms payment.

Client result pages read `?tranId=` and fetch own order (`GET /api/v1/orders/my` filtered client-side by tranId). On the success return they also read `?session_id=` and poll `GET /payments/verify-session` (~2s, bounded ~30s, then manual recheck) until a terminal status — the verify fallback and the webhook share one finalizer, so whichever lands first confirms the payment and the other is a safe no-op.

## 9. Endpoint Summary by Middleware (Challenge-2 matrix)

| Guard | Endpoints |
|---|---|
| Public | `GET /health`, `GET /batches`, `GET /batches/:id`, `GET /reviews/batch/:batchId`, `GET /crops`, BetterAuth public routes, Stripe webhook (§8) |
| `verifyToken+verifyUser` | `POST /orders`, `GET /orders/my`, `GET /orders/:id`, `GET /orders/:orderId/receipt`, `POST /orders/:id/pay`, `POST /reviews`, `GET /payments/my`, `GET /payments/:paymentId` |
| `verifyToken+user\|operator` | `POST /ai/chat`, `GET /ai/conversations`, `GET /ai/conversations/:id`, `DELETE /ai/conversations/:id` (login-only, ADR-007) |
| `verifyToken` (any role, self) | `PATCH /users/me` |
| `verifyToken+verifyOperator` | §6 all (writes also `isVerified`) |
| `verifyToken+verifyAdmin` | §7 all |

*Open decisions are labelled D-API-1…8 above; resolve defaults at build start and update this spec in the same commit.*
