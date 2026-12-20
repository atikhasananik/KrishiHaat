# Software Requirements Specification (SRS) — KrishiHaat

| Field | Value |
|---|---|
| System | KrishiHaat — Farm-to-Home Harvest Pre-Order Platform (client + Express server) |
| Assignment | Assignment-10, Category 0008 (Main 50 + Challenge 10) |
| Version | 1.0 — 17 Dec 2026 |
| Inputs | Assignment-10 brief; `ASSIGNMENT-ANALYSIS.md`, `PRODUCT-VISION.md`, `PERSONAS.md`, `USER-JOURNEYS.md`, `COMPETITOR-RESEARCH.md`, `PRD.md`, `BRD.md` |

**Conventions**

- **FR-NNN** = functional requirement · **NFR-NNN** = non-functional requirement (incl. performance §14, security §15, deployment §16). IDs are unique and stable; traceability to PRD §8 IDs is in Appendix A.
- **Priority/source:** `M` = Required–Main · `C` = Required–Challenge · `D` = PRD decision (choice where the brief allows options) · `R` = Recommendation (not an assignment requirement) · `A` = Assumption to validate. Nothing marked `R`/`A` may be treated as mandatory.
- Every requirement uses testable language ("shall …") with a **Verification** method. Vague quality words are avoided; where the assignment sets no numeric target (notably performance budgets, §14), the gap is stated and any number is marked `R`.
- This SRS specifies *behaviour and contracts*, not code. Tech-stack lock-in and the one deviation (native MongoDB driver instead of Mongoose) are recorded in §2.3/§8.5.

---

## 1. Introduction

### 1.1 Purpose
Implementation-ready software specification for KrishiHaat: what the client/server system shall do, how it shall be secured, validated and deployed, and how each statement is verified. Business intent lives in `BRD.md` (BR-001…057); user stories/acceptance tests in `PRD.md` §9–10.

### 1.2 Scope of the system
A two-tier web system (Next.js client + separate Express API server) implementing: public batch discovery, BetterAuth authentication with roles, operator verification, crop/batch/order/payment management over **5 MongoDB collections**, Stripe Checkout prepayment with oversell protection, role dashboards with server-side aggregation analytics + chart, and one server-side Gemini AI feature. Out-of-scope items: `PRD.md` §13 / `BRD.md` BR-038ff.

Owner-approved implementation decision ADR-010 makes Stripe Checkout the sole payment provider.

## 2. System Overview

### 2.1 System context

```
Browser (Next.js App Router client, Vercel)
  │  BetterAuth client (session) · JWT Bearer on APIs · ImgBB uploads
  ▼
Express API server (public HTTPS origin)
  ├─ BetterAuth (MongoDB adapter + JWT)        ── MongoDB Atlas (5 collections)
  ├─ modules: crop · batch · order · payment · user/admin · ai · auth
  ├─ middlewares: verifyToken · verifyUser · verifyOperator · verifyAdmin
  ├─ Stripe Checkout: hosted session → signed webhook → payment/order/stock settlement
  └─ Google Gemini (server-side call only, DB-grounded prompts)
```

### 2.2 Component responsibilities

| Component | Responsibility |
|---|---|
| Client (Next.js 16 App Router, TS, Tailwind, Motion) | Public pages, auth UI, dashboards, charts (Recharts), toasts; holds **no** server secrets |
| Express server (Express 5, TS) | Modular APIs (§9), business-rule enforcement (§4/§12), aggregation stats, Stripe Checkout orchestration, Gemini calls, BetterAuth + JWT issuance/verification |
| MongoDB (native driver) | `users, crops, batches, orders, payments` (+ BetterAuth-owned auth collections, not counted) |
| Stripe Checkout | Hosted payment page + signature-verified webhooks |
| Gemini | Inference behind `POST /api/v1/ai/...` only |

### 2.3 Technology constraints **[M]**

Next.js App Router; TypeScript (both tiers); Tailwind CSS; Motion (framer-motion) on banner + batch cards; separate Express backend following the modular pattern (route/controller/service/collection-layer per feature); MongoDB via **native driver (owner decision, deviation from brief's "Mongoose model" wording — confirm with instructor, see Appendix B OD-4)**; BetterAuth + JWT role auth; Stripe Checkout (ADR-010); Gemini server-only. Installed-version realities: Next 16.5.2, Express 5.3, React 19, Tailwind v4 (ASSIGNMENT-ANALYSIS §2, §20).

## 3. System Actors

| Actor | Type | Interaction summary |
|---|---|---|
| Buyer (`user`) | Human | Browses, pre-orders, pays, tracks, AI chat (PRD US-001/010–017/021) |
| Operator (`operator`) | Human | Verified-only batch CRUD + fulfilment cascades (US-002/007–009/018) |
| Admin (`admin`) | Human | Crop CRUD, user/verification management, monitoring, analytics (US-005/006/019) |
| Stripe Checkout | External system | Hosted payment page + signed server webhook (§10) |
| Google Gemini | External system | Server-invoked inference (§11) |
| BetterAuth | Library/service component | Registration/email-password login, sessions, JWT issuance (§6) |
| MongoDB | External system | Persistence + aggregation (§8) |
| ImgBB (or chosen host) | External system | Profile/crop/batch image URLs |

## 4. Functional Requirements — Core Features

### 4.1 Public browsing & discovery

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-001 | Home hero shall show the farm-direct headline, subtitle, and CTAs Browse Harvests (`/batches`) + Sell Your Harvest (`/register`); Motion animation shall run on the banner and batch cards. | M | UI inspection; animation observable on load/scroll. |
| FR-002 | Home shall show the **6 latest** batches with `status='open'` ∧ `availableKg>0`, in equal-height/width cards: image, title, crop, district, harvest date, price/kg, available kg, farm name, View Details. | M | Seed/API check vs query (US-010 AC-010.1). |
| FR-003 | Home shall include "How KrishiHaat Works" (Choose → Pre-order kg → Pay Securely → Delivered After Harvest) and exactly one additional original themed section. | M | Page inspection. |
| FR-004 | `/batches` shall render all `open` batches in a 3/2/1-column responsive grid using the FR-002 card; `availableKg=0` batches shall show Sold Out and a disabled order action; zero matches shall show an empty state. | M | Viewport checks; sold-out seed batch (US-010 AC-010.3). |
| FR-005 | `/batches/[id]` shall show image, title, crop+category, description, district, harvest date, price/kg, min order, delivery charge, available/total kg with progress indication, and operator summary (farm, name, district). | M | UI vs seeded batch fields (US-012 AC-012.1). |
| FR-006 | Requesting a non-existent batch id or unknown route shall render the custom farm-themed Not Found page with Back to Home. | M | `GET /batches/<bogus>` → 404 page (US-012 AC-012.2). |
| FR-007 | `/about` shall be a public page reachable from the navbar. | M | Route exists logged-out. |

### 4.2 Search, filtering, sorting, pagination

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-008 | Batch search shall execute server-side: `search` matches batch title or crop name in the Mongo query (no client-side filtering of a full list). | C1 | API test: response filtered; server query inspected (US-011 AC-011.1). |
| FR-009 | Category and district filters shall execute server-side (`category`, `district` params). | C1 | API tests singly + combined (AC-011.2). |
| FR-010 | Sort shall execute server-side: `price-asc` (Low→High), `price-desc` (High→Low), harvest-soonest. | C1 | API ordering assertions (AC-011.2). |
| FR-011 | Search/filter/sort/page state shall live in URL search params; full reload shall reproduce identical results. | C1+C3 | Reload test (AC-011.4). |
| FR-012 | Pagination shall default to **9 per page** (`page`, `limit` params), return `{batches,total,page,totalPages}`, and render Previous/Next + page numbers; page slice and total remain correct under any FR-008…010 combination. | C3 | API math test with >9 seeds (AC-011.3). |
| FR-013 | Changing search/filter/sort shall reset pagination to page 1. | C3 | UI test (AC-011.4). |

### 4.3 Crop management

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-014 | Admin shall be able to create crops with unique `name`, category enum (6 values), image, season, description; `isActive` defaults true. | M | US-006 AC-006.1/006.2. |
| FR-015 | Admin crop table shall show image, name, category, season, Active/Inactive; Add/Edit shall work via modal or page. | M | UI inspection + CRUD round-trip. |
| FR-016 | Admin shall activate/deactivate crops; inactive crops shall be excluded from operator batch creation (client dropdown **and** server check). | M | US-006 AC-006.3/006.4. |
| FR-017 | Crop delete shall succeed only when no batch references the crop; otherwise the server shall reject and the UI shall toast an error directing to deactivation. | M | US-006 AC-006.3. |

### 4.4 Batch management & fulfilment

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-018 | A verified operator shall create a batch with: active-crop selection, title, description, image, district, **future** harvest date, totalKg, pricePerKg, minOrderKg, deliveryCharge — all numeric values > 0, validated client + server. | M | US-007 AC-007.1/007.2. |
| FR-019 | On creation the server shall store `status='open'`, `availableKg=totalKg`, copied `cropName/category`, and session-derived `operatorName/operatorEmail/farmName` (client-supplied operator identity ignored). | M | DB inspection (US-007). |
| FR-020 | My Batches shall list only the caller's batches with image, title, crop, harvest date, sold/total kg, price/kg, status badge. | M | US-008 context; scoping test. |
| FR-021 | Batch edit shall be accepted only while `status='open'` and only if new `totalKg ≥` sold kg (`totalKg − availableKg` at edit time, server-checked). | M | US-008 AC-008.1/008.2. |
| FR-022 | Batch delete shall be accepted only if zero confirmed orders exist; UI shall require confirmation modal. | M | US-008 AC-008.3. |
| FR-023 | Status endpoint shall accept only `open→dispatched`, `dispatched→delivered`, `open→cancelled`, only from the owning operator; every other transition shall be rejected with no state change. | M | US-009 AC-009.1…009.4 matrix test. |
| FR-024 | Dispatch shall cascade `confirmed→dispatched` to that batch's orders; deliver shall cascade `dispatched→delivered`. | M | US-009 AC-009.1/009.2. |
| FR-025 | Cancel (confirmation modal warning of Refund Pending) shall set batch `cancelled` and its confirmed orders `cancelled` + `paymentStatus='refund_pending'`. | M | US-009 AC-009.3. |
| FR-026 | Batch buyer list shall show, per order: buyerName, buyerPhone, deliveryDistrict, deliveryAddress, quantityKg, totalAmount, order status, paymentStatus; header summary shall show total orders, kg sold, kg left, batch revenue — scoped to the owning operator. | M | US-009 AC-009.5. |

### 4.5 Pre-order & inventory

| ID | Requirement | Priority | Verification |
|---|---|---|---|
| FR-027 | Order action gating: logged-out ⇒ redirect `/login` and return to the batch after login; role `operator`/`admin` ⇒ hidden/disabled with *"Only buyers can place orders."*; sold-out/not-open/past-harvest ⇒ disabled with the specific reason. | M | US-012 AC-012.3/012.4/012.5. |
| FR-028 | Order form shall present read-only Name/Email (session) and editable Phone, Delivery District (64-list), Delivery Address, Quantity kg. | M | US-013 AC-013.1. |
| FR-029 | While quantity is entered, the form shall display live `qty × pricePerKg + deliveryCharge = total`. | M | US-013 AC-013.2 arithmetic. |
| FR-030 | Quantity shall be validated client **and** server as: integer, ≥ `minOrderKg`, ≤ `availableKg`, and batch `open` with future harvest date; any violation ⇒ error, no order persisted. | M | US-013 AC-013.3 (incl. direct API calls). |
| FR-031 | On valid submit the server shall persist the order as `pending`/`unpaid` with unique `tranId`, batch snapshots, and server-computed `totalAmount` — before/regardless of payment initiation outcome. | M | DB inspection (US-013 AC-013.4). |
| FR-032 | `availableKg` shall change **only** on validated payment (FR-076); pending/failed/cancelled attempts shall not change it. | M | US-015 (fail) stock unchanged. |
| FR-033 | `availableKg=0` on an `open` batch shall present as Sold Out (FR-004) without changing stored `status`. | M | US-014 AC-014.4. |
| FR-034 | Stock decrement shall be a single atomic conditional update (`_id ∧ status='open' ∧ availableKg ≥ qty`, increment −qty); application-level read-modify-write is prohibited. | C4 | Code inspection + US-016 race test. |
| FR-035 | If the atomic decrement finds insufficient stock after a VALID payment, the order shall become `cancelled`/`refund_pending`, the VALID payment record shall be retained, and the buyer shall be redirected with a "sold out, refund pending" message; `availableKg` shall never become negative. | C4 | US-016 AC-016.1/016.2. |

### 4.6 Tracking & dashboards

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-036 | Buyer order list shall show own orders with per-status colours for order status and payment badge (Unpaid/Paid/Refund Pending), filterable by All/Confirmed/Dispatched/Delivered/Cancelled/Failed. | M | US-017 AC-017.2. |
| FR-037 | Buyer overview shall show Total Orders, Active (confirmed+dispatched), Total Kg Purchased, Total Spent — computed from the caller's orders/payments. | M | US-017 AC-017.1 recompute. |
| FR-038 | Buyer payment history shall list every own payment attempt: batch/crop, amount, tranId, method, VALID/FAILED/CANCELLED, date. | M | US-017 AC-017.3. |
| FR-039 | Operator overview shall show Total Batches, Open Batches, Total Kg Sold, Total Revenue (VALID only, own scope) — computed by server aggregation (FR-041). | M | US-018 AC-018.1/018.2. |
| FR-040 | Admin overview shall show Total Users, Total Operators incl. awaiting-verification count, Total Batches, Total Revenue (VALID only); admin tables: users (role filter + verify/unverify), batches (read-only + status filter), transactions (status filter + VALID total headline). | M | US-019 AC-019.1…019.4. |
| FR-041 | All overview/chart figures shall be computed by MongoDB aggregation pipelines (`$match/$group/$sum`) on the server, scoped by caller identity; chart series shall equal its aggregation output. | M | Aggregation spot-checks vs raw collections (US-018/019). |
| FR-042 | Profile (`/dashboard/profile`, all roles) shall allow updating name, photo, phone, district, address (+ farmName for operators); email/role read-only; updates shall reflect in navbar/topbar without re-login. | M | US-004 AC-004.1/004.2. |

### 4.7 Ratings and reviews (owner-approved extension, ADR-015)

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-102 | Only an authenticated buyer may review their own order, and only when its saved status is `delivered` and payment status is `paid`. The server derives buyer, batch, and operator/farm data from the order; client identity/status fields are rejected. | D | AC-076/077; owner-scoped API tests |
| FR-103 | Review rating shall be an integer 1–5; trimmed comment shall be 10–500 characters. MongoDB shall enforce one review per order with a unique index; duplicate submissions, including races, return a conflict. | D | AC-078/079; index and duplicate tests |
| FR-104 | Public batch review pages shall return only verified-purchase reviews, newest first and paginated, with comment, rating, date, and first name plus last initial only; email and full buyer name shall not be returned. | D | AC-080; public response/privacy test |
| FR-105 | Public batch list and detail responses shall include farm-wide `averageRating` and `totalReviews`, grouped by `operatorEmail`; farms without reviews return 0 and 0. Aggregation shall avoid per-card application queries and preserve existing batch pagination/filtering. | D | AC-081; aggregation/API tests |
| FR-106 | Buyer order history shall show review state and offer an accessible review form only for paid delivered orders; successful submission shall update the row without a full-page reload. | D | AC-082; responsive UI test |

## 5. Non-Functional Requirements

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| NFR-001 | The server shall be organised in feature modules (crop, batch, order, payment, review, ai, auth/user) each exposing route/controller/service/collection-layer with no cross-module DB access except via services — verifiable by directory/code inspection. | M | Structure inspection vs ASSIGNMENT-ANALYSIS §9 (extra `dashboard` module must be justified or folded in — OD-5). |
| NFR-002 | Public grid shall render 3/2/1 columns at desktop/tablet/mobile widths; navbar shall collapse to a hamburger on mobile; dashboard sidebar shall collapse on small screens; no horizontal overflow at 360px width. | M | Viewport tests at 360/768/1280px (US-010 AC-010.2). |
| NFR-003 | Logo style/size, heading style, button style, status-badge colours and card/image dimensions shall be identical wherever the element appears (checklist inspection across ≥5 routes incl. all dashboards). | M | Visual audit checklist (PRD FR-X-05). |
| NFR-004 | Every data-driven route shall present a loading/skeleton state before content; no route shall render a blank page while loading. | M | Throttled-network UI test. |
| NFR-005 | All user-facing success/error outcomes in §13 shall use toasts; the codebase shall contain no `alert()`/`confirm()` browser dialogs (confirmation flows use modals). | M | Code search + flow tests. |
| NFR-006 | Motion (framer-motion) entrance/scroll-reveal or hover animation shall be present on the home banner and batch cards and shall not block content if JS animation fails. | M | UI inspection on/offline-throttled. |

## 6. Authentication Requirements

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-043 | Registration shall accept name, email, password, phone, district (64-list), account type; Operator type additionally requires farmName. | M | US-001/US-002. |
| FR-044 | Password rule (≥6 chars, ≥1 uppercase, ≥1 lowercase) shall be enforced with inline field errors on register; the server shall not accept registrations violating it. *(Server enforcement: [D] at build — brief mandates client display; mirror server-side for safety.)* | M/D | US-001 AC-001.2 + direct API test. |
| FR-045 | Server shall sanitise registration role: input ∉ {`user`,`operator`} ⇒ stored `user`; `isVerified` defaults false; `role` defaults `user`. | M | US-001 AC-001.4; DB check. |
| FR-046 | Email/password login shall validate input, establish session/JWT, and toast on wrong credentials without creating a session. | M | US-003 AC-003.1/003.2. |
| FR-047 | The login page shall support Google sign-in via BetterAuth; Google signups shall default to role `user`. OAuth secrets shall remain server-side. | M | AC-008 |
| FR-048 | Post-login redirect shall go to the originally requested protected page when one was recorded, otherwise the role's dashboard home. | M | US-003 AC-003.3. |
| FR-049 | Already-authenticated visits to `/login`/`/register` shall redirect to the user's dashboard. | M | US-020 context test. |
| FR-050 | BetterAuth shall run **server-side** with the MongoDB adapter; additional fields: `role, phone, district, address, farmName, isVerified`. | M | Auth config + DB fields inspection. |
| FR-051 | After login the client shall obtain a JWT and attach `Authorization: Bearer <token>` to every protected API request. | C2 | Network inspection on ≥3 protected calls (US-014 path incl.). |
| FR-052 | Registration success ⇒ toast + own-dashboard redirect; failure (incl. duplicate email) ⇒ error toast, form state preserved. | M | US-001 AC-001.1/001.3. |

## 7. Authorization Requirements

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-053 | `verifyToken` shall reject missing/invalid JWT with **401** and, on success, expose the token email as `req.user`. | C2 | API tests: no token / tampered token → 401 (endpoint matrix, §9.2). |
| FR-054 | `verifyUser`/`verifyOperator`/`verifyAdmin` shall load the user by token email and reject role mismatches with **403**. | C2 | Cross-role API tests per matrix row. |
| FR-055 | Operator batch create/change endpoints shall additionally require `isVerified=true` (403 otherwise), over and above role check. | C2 | US-005 AC-005.2, US-007 AC-007.3. |
| FR-056 | All protected queries shall scope by token email (buyer orders/payments; operator batches/orders/stats) — email values from URL/body shall never widen scope. | C2 | US-017 AC-017.2, US-018 AC-018.2, injection-style API tests. |
| FR-057 | Client route guards shall: logged-out→`/login`; wrong-role→own dashboard or Forbidden page; and shall not redirect authenticated users on reload (guard waits for session resolution). | M | US-003 AC-003.5, US-020 AC-020.2 (reload each dashboard route). |
| FR-058 | Unverified operators shall see the verification banner on their dashboard and shall be blocked from Add-Batch in UI and API, while remaining able to log in/view dashboard. | M | US-002 AC-002.2. |
| FR-059 | Admin verify/unverify shall be admin-guarded and effective immediately for FR-055 checks. | M | US-005 AC-005.1. |

**Endpoint→middleware matrix (normative):** public — `GET batches`, `GET batches/:id`, `GET crops`; `verifyUser` — `POST orders`, `GET orders/my`, `GET payments/my`, `POST ai/*`, payment init; `verifyOperator` — batch POST/PATCH/DELETE, `PATCH batches/:id/status`, `GET batches/:id/orders`, `GET operator/stats`; `verifyAdmin` — crop POST/PATCH/DELETE, `GET admin/users`, `PATCH admin/users/:id/verify`, `GET admin/batches`, `GET admin/payments`, `GET admin/stats`. (Full table: ASSIGNMENT-ANALYSIS §9.)

## 8. Data Requirements

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-060 | The five core collections are `users, crops, batches, orders, payments` per ASSIGNMENT-ANALYSIS §8.1. Owner-approved exceptions `ai_conversations` (ADR-007) and `reviews` (ADR-015) bring the current application total to seven; no further collection without a superseding ADR. | M for core; D for approved extensions | Schema/DB inspection vs §8.1 and ADR-007/015. |
| FR-061 | Relationships shall hold as references/snapshots: core references in §8.1; reviews use unique `orderId`, `batchId`, and buyer/operator email snapshots. Dangling review references shall not be creatable through the API. | M for core; D for review | API negative tests and scoped-write tests. |
| FR-062 | Uniqueness shall be enforced in MongoDB: unique index on `crops.name`, `orders.tranId`, and `reviews.orderId`; duplicate writes shall fail and surface as errors, not silent overwrites. | M for core; D for review | Duplicate-create and duplicate-review tests. |
| FR-063 | Query-supporting indexes shall exist for batches (status, harvestDate, district, category, operatorEmail), orders (buyerEmail, batchId, status), payments (tranId, status, operatorEmail), and reviews (orderId, operatorEmail, batchId/createdAt). | D | `getIndexes()` inspection. |
| FR-064 | Live seed data shall contain ≥8 crops, ≥2 verified operators, ≥10 batches spanning open (incl. ≥1 sold-out), dispatched, delivered (cancelled optional but useful), and paid orders — with internally consistent amounts/tranIds/statuses and `availableKg` arithmetic. | M | Seed audit query (BR-043). |
| FR-065 | Persistence shall use the **MongoDB native driver** through per-module collection accessors + TypeScript interfaces + service-level validation and ObjectId checks (no Mongoose). Aggregation shall use driver pipelines. **Deviation from brief wording — see OD-4.** | D | Code inspection; `mongodb` is the only ODM/driver dep. |
| FR-066 | Snapshot fields (batch/order/payment/review copies) shall be written at creation time from authoritative sources (session/crop/order rows), not from client payloads. | M for core; D for review | Tampered-payload tests (US-013 AC-013.4 pattern; AC-076). |

## 9. API Requirements

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-067 | All APIs shall mount under the **`/api/v1`** prefix (owner decision 2026-12-17, closing OD-1), used identically by client, server webhooks and docs; BetterAuth mounts at `/api/v1/auth`. Mixing prefixes fails this requirement. | M/D | Config/code inspection. |
| FR-068 | Public endpoints (§7 matrix) shall succeed without any token; protected endpoints shall fail per FR-053/054 without/with-wrong token. | C2 | Matrix test pack. |
| FR-069 | Batch list endpoint shall accept `search, category, district, sort, page, limit` and respond `{batches,total,page,totalPages}` (FR-012). | C1+C3 | US-011 API assertions. |
| FR-070 | Success responses shall use one documented JSON envelope and error responses one documented shape with HTTP status + human message. *Envelope specifics: [D] — brief does not mandate a shape; choose once, use everywhere.* | D | Contract inspection + negative tests. |
| FR-071 | HTTP semantics: 401 = missing/invalid token, 403 = authenticated but not entitled **[M, brief]**; 400 = validation/illegal transition, 404 = missing resource, 409 = uniqueness/state conflict **[D — adopted convention, testable once adopted]**. | M/D | Status-code assertions in API tests. |
| FR-072 | The server shall receive Stripe webhooks as raw JSON and verify the `Stripe-Signature` against the original request bytes before parsing or processing them. | M | Valid/invalid signature tests against raw payload bytes. |
| FR-073 | No endpoint shall leak stack traces, secrets, or other users' records in responses or errors. | M | Negative tests + response inspection. |

## 10. Payment Requirements (Stripe Checkout)

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-074 | Payment initiation shall be protected (`verifyUser`): validate FR-030, persist order (FR-031), compute the BDT total server-side, convert it to integer paisa, then create a Stripe Checkout Session with order metadata. | M | US-014 AC-014.1; inspect Stripe request amount and metadata. |
| FR-075 | The API shall return the hosted Checkout URL and the client shall redirect the buyer to it (no in-page card collection). | M | Redirect observation. |
| FR-076 | Only a signature-verified Stripe webhook with a matching session, order metadata, amount, and BDT currency may confirm payment. Browser redirects are not proof of payment. | M | Signed webhook tests, including signature and amount/currency mismatch probes. |
| FR-077 | On verified paid session: persist VALID payment, atomically decrement stock (FR-034), set order `confirmed`/`paid`. On stock-loss: FR-035 path; retain payment as VALID and set order `cancelled`/`refund_pending`. | M+C4 | DB state and webhook replay assertions (US-014/016). |
| FR-078 | On verified async failure or session expiration: set order `failed`, persist FAILED/CANCELLED payment, leave stock unchanged. A failed PaymentIntent that can be retried within an open Checkout Session does not fail the order. | M | Signed webhook event tests; no stock changes. |
| FR-079 | Payment result pages shall display batch, kg, amount, tranId + My Orders action and reflect server order status; a browser redirect alone shall not claim confirmation. Checkout cancellation remains pending until a signed payment event or session expiry; the success page shall support the oversell/refund-pending variant (FR-035). | M | US-014/015/016 page-content checks. |
| FR-080 | Client-supplied amounts/prices shall never influence charges, confirmations or revenue at any step (FR-024 applied to payments). | M | Tamper tests (US-013 AC-013.4 + signed-webhook mismatch probe). |

## 11. AI Requirements

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-081 | AI calls shall occur only in the server `ai` module via the product's own `POST /api/v1/ai/...` (login-guarded per §9 matrix); the Groq key shall exist only in server env. | M | Network/code/env inspection (US-021 AC-021.2). |
| FR-082 | The model shall receive a KrishiHaat system instruction (friendly farm-produce assistant; stay on platform topics; decline unrelated requests). | M | Off-topic probe (US-021 AC-021.4). |
| FR-083 | Marketplace prompts shall be parsed into bounded server-validated search criteria and include only matching live open, in-stock batch data (crop/title/category, district, price, harvest, quantity) as structured context; general farming questions shall not be treated as product searches. The assistant shall not invent batches. | M | Search/filter and grounded-answer tests vs DB (US-021 AC-021.1), including no-match and database-failure honesty. |
| FR-084 | The AI UI shall show a loading indicator during the request and a friendly error state on failure/quota exhaustion (no crash, no blank chat). | M | Forced-failure test (AC-021.3). |
| FR-085 | The AI feature shall be reachable from navbar or dashboard and described in README. | M | Nav inspection + README check. |
| FR-086 | Committed feature **[D]**: Harvest Assistant chatbot recommending real open batches to buyers. Other brief ideas (description writer, storage/recipe tips, price suggestion) are **[Optional]** second features. | M/D | US-021 acceptance. |

## 12. Validation Requirements

All rules below are enforced **server-side**; client enforcement (where stated in PRD §8) is in addition, never instead.

| ID | Field/area | Rule | Pri | Verification |
|---|---|---|---|---|
| FR-087 | Password | ≥6 chars, ≥1 uppercase, ≥1 lowercase | M | US-001 AC-001.2 + direct API probes |
| FR-088 | Registration role | ∈ {`user`,`operator`} else stored `user`; operator ⇒ farmName non-empty | M | US-001 AC-001.4, US-002 AC-002.1 |
| FR-089 | District (register, batch, delivery, profile) | Must be one of the 64 districts (shared canonical list) | M | Bogus-district API rejection tests |
| FR-090 | Quantity (order) | Integer, ≥ minOrderKg, ≤ availableKg (FR-030) | M | US-013 AC-013.3 |
| FR-091 | Batch numerics/date | totalKg, pricePerKg, minOrderKg, deliveryCharge > 0; harvestDate future datetime | M | US-007 AC-007.2 |
| FR-092 | Crop | name unique (FR-062); category in 6-enum; required fields present | M | US-006 AC-006.2 |
| FR-093 | Money/total | Computed server-side only (FR-024/031/080); floats rounded to 2dp BDT at persistence *[D]* | M/D | Tamper tests; rounding spot-checks |
| FR-094 | Contact/delivery | Phone + delivery address non-empty on order; profile phone/address/district validated on update | M | Empty-field API probes |

## 13. Error Handling Requirements

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| FR-095 | Every failed user action (auth, CRUD, status change, payment outcome, AI) shall produce a toast or inline error naming the problem in plain language; no `alert()`/`confirm()` (NFR-005). | M | Flow tests per PRD §9. |
| FR-096 | Unknown routes and missing resources (batch/order ids) shall render the custom Not Found page (FR-006), never a framework default error page. | M | Route probes incl. reload. |
| FR-097 | 401 responses shall route the client to login (preserving return-to where applicable); 403 shall show Forbidden/own-dashboard handling per FR-057 — neither shall render a blank/error page. | M/C2 | Expiry/tamper-token UI tests. |
| FR-098 | Payment fail/cancel/invalid outcomes shall follow FR-078/079 messaging (nothing charged / refund-pending distinction) — never a generic error page. | M | US-015/016. |
| FR-099 | Empty collections (no batches/orders/payments matching) shall render friendly empty states, distinct from loading and error states. | M | US-011 AC-011.5 + dashboard empty-seed checks. |
| FR-100 | Destructive/irreversible actions (batch delete, batch cancel, crop delete attempt outcomes) shall require confirmation modals where specified (FR-022/025) and optimistic UI shall not claim success before server confirmation. | M | UI tests incl. server-rejection paths (US-008). |
| FR-101 | AI failures (timeout/quota/provider error) shall map to the FR-084 friendly error; stack/provider details shall not reach the UI. | M | Forced-failure test (US-021 AC-021.3). |

## 14. Performance Considerations

*The assignment specifies no latency/throughput budgets. Items below are therefore either (a) measurable consequences of mandated behaviour, or (b) explicitly **[R]ecommendations** with proposed budgets for owner approval — none may be quoted as assignment requirements.*

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| NFR-007 | Batch listing shall be paginated server-side with default page size 9 (FR-012): the batch-list response shall never contain more than the requested page of documents. | C3 | Response-size assertion with >9 seeds. |
| NFR-008 | Overview/chart statistics shall be computed by server aggregation (FR-041); the client shall not download row sets to compute them. | M | Network-payload inspection. |
| NFR-009 | Home batch section shall fetch at most the 6-batch slice (FR-002), not the full open catalogue. | M | API/network inspection. |
| NFR-010 | *[R]* Proposed budgets for owner approval (not assignment-derived): p95 ≤ 800 ms for `GET batches` and dashboard reads on production; p95 ≤ 2 s for order/payment init excluding gateway time; suggest `limit` cap (e.g. ≤ 50) despite brief's uncapped `limit\|\|9` sketch. Adopt only via change control. | R | Load/latency sampling post-deploy. |
| NFR-011 | Images shall be served from the image host/CDN URLs stored in documents; the API server shall not proxy/store image binaries. | D | Payload inspection (FR-081 pattern). |

## 15. Security Requirements

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| NFR-012 | All secrets shall live in env vars only: client `.env.local` (public keys only, e.g. ImgBB), server `.env` (MongoDB URI, BetterAuth secret, JWT keys, Stripe secrets, Groq key). No secret shall appear in source, bundle, or committed files (`.gitignore` covers `.env*` with example-file exceptions). | M | Repo/bundle secret scan. |
| NFR-013 | The Groq key shall be used only server-side (FR-081) and shall never be prefixed `NEXT_PUBLIC_` or otherwise shipped to the browser. | M | US-021 AC-021.2. |
| NFR-014 | Server CORS shall allow only the production client origin (+ explicit localhost dev origins); BetterAuth `trustedOrigins` shall list the same production origin. Wildcard CORS with credentials is prohibited. | M | Preflight probes from foreign origin → blocked. |
| NFR-015 | Prices/totals computed server-side (FR-024); ownership checks on every mutating batch/order endpoint (FR-023/056); payment confirmation only via a verified Stripe webhook (FR-076). | M | Tamper/IDOR test pack. |
| NFR-016 | Passwords shall be stored only as BetterAuth-managed hashes; the application shall never persist plaintext passwords or log credentials/tokens. | M | DB field inspection; log review. |
| NFR-017 | Role/`isVerified` changes shall be possible only via admin-guarded endpoints (FR-054/055/059); profile updates shall ignore client-sent role/email (FR-042). | M | Privilege-escalation probes. |

## 16. Deployment Requirements

| ID | Requirement | Pri | Verification |
|---|---|---|---|
| NFR-018 | Client and server shall be deployed at public HTTPS origins; Stripe's webhook endpoint shall be reachable at the deployed **server** origin. Localhost webhook URLs in production fail this requirement. | M | Config inspection + Stripe test-mode webhook flow (US-014). |
| NFR-019 | Every client route (public, dashboard, payment results) shall load correctly on direct navigation **and** full reload; authenticated reloads shall not bounce to `/login` (FR-057). | M | Reload matrix test (PRD §10.1). |
| NFR-020 | Production smoke shall show no CORS errors, no 404s on exercised assets/APIs, and no 504/timeout failures across the PRD §9 flows. | M | Smoke script run log. |
| NFR-021 | Hosting dashboards shall carry the same env var *names* as local `.env`/`.env.local` (values secret); a var present in code but absent in production shall fail deployment checks before demo. | M | Env checklist diff local-vs-prod names. |
| NFR-022 | The server production build/start path shall actually emit and run the server (current scaffold conflict: `tsconfig noEmit` vs `node dist/server.js` — ASSIGNMENT-ANALYSIS §2.2 — shall be resolved in the build setup, e.g. separate emit config or tsx runtime). | M | Clean-checkout `build && start` succeeds; health route responds. |
| NFR-023 | Submission artefacts shall exist on the live deployment: seed volumes (FR-064), working Admin/Operator/User test accounts, README per repo (live URL, credentials, features incl. AI, packages), ≥20 client + ≥12 server meaningful commits. | M | BR-051…054 audit. |

## Appendix A — Traceability (PRD §8 → SRS)

| PRD area | SRS | PRD area | SRS |
|---|---|---|---|
| FR-AUTH | FR-043…052 (+ §7 FR-053…059) | FR-ORD / FR-INV | FR-027…035 |
| FR-PROF | FR-042 | FR-PAY | FR-074…080 |
| FR-VER | FR-047/048/058/059 | FR-TRACK / FR-BDASH | FR-036…038 |
| FR-CROP | FR-014…017 | FR-ODASH / FR-ADASH / FR-AN | FR-039…041 |
| FR-BATCH | FR-018…026 | FR-AI | FR-081…086 |
| FR-BROWSE | FR-001…007 | FR-X / FR-NFR (partial) | FR-057, §5 NFR-001…006, §13, §15–16 |
| FR-DISC | FR-008…013 | FR-DATA | FR-060…066 |
| FR-REV (ADR-015 extension) | FR-102…106 | Reviews API/storage | AC-076…082 |

## Appendix B — Open Decisions & Assumptions (resolve before/at build)

| ID | Item | Default until decided |
|---|---|---|
| OD-1 | API prefix (FR-067) | ✅ **Resolved 2026-12-17: `/api/v1`** (matches scaffold mount; BetterAuth at `/api/v1/auth`). See API-SPEC §1. |
| OD-2 | JSON success/error envelope shape (FR-070) + 400/404/409 adoption (FR-071) | Adopt stated convention at build start. |
| OD-3 | Unverify-operator effect on existing batches (PRD §8.3 note) | Blocks new writes only; existing batches untouched. |
| OD-4 | **Native driver vs brief's Mongoose wording (FR-065)** — confirm examiner acceptance | Proceed native per owner instruction; record in ADR-002 + README. |
| OD-5 | Existing empty `modules/dashboard` dir: keep as stats module or fold into user/batch services (NFR-001) | Fold unless stats endpoints justify it. |
| OD-6 | External credentials/hosts: MongoDB, Stripe account, Gemini, Google OAuth client, ImgBB, server host (ASSIGNMENT-ANALYSIS §23) | Blockers for FR-074/081 and NFR-018 acceptance runs. Verify supported merchant country and BDT eligibility. |
| OD-7 | Performance budgets NFR-010 | **[R]** — adopt only by owner decision. |

## Appendix C — Definitions

**Batch/Order/Payment statuses:** batch `open|dispatched|delivered|cancelled`; order `pending|confirmed|dispatched|delivered|failed|cancelled`; `paymentStatus` `unpaid|paid|refund_pending`; payment `PENDING|VALID|FAILED|CANCELLED`. **Sold Out:** derived (`open ∧ availableKg=0`). **Snapshot fields:** values copied onto child documents at creation (ASSIGNMENT-ANALYSIS §8.1). **Aggregation stats:** server-computed `$match/$group/$sum` results (FR-041).

*Consistency verified: every [M]/[C] FR/NFR above traces to a PRD §8 requirement and an assignment clause via Appendix A; unsupported numbers are confined to NFR-010 [R]; known deviations/unknowns are isolated in Appendix B instead of being silently normalised.*
