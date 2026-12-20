# Product Requirements Document (PRD) — KrishiHaat

| Field | Value |
|---|---|
| Product | KrishiHaat — Farm-to-Home Harvest Pre-Order Platform |
| Assignment | Assignment-10, Category 0008 · Total 60 marks (Main 50 + Challenge 10) |
| Version | 1.0 — 17 Dec 2026 (discovery baseline) |
| Authors (roles) | Senior Product Manager + Senior Software Architect |
| Sources of truth | Assignment-10 brief; `docs/01-discovery/ASSIGNMENT-ANALYSIS.md`, `PRODUCT-VISION.md`, `PERSONAS.md`, `USER-JOURNEYS.md`, `COMPETITOR-RESEARCH.md` |
| Status | Implementation-ready requirements baseline. **No application code is defined by this document.** |

**Labelling convention (applies everywhere):**

- **[Required–Main]** — mandatory assignment requirement (50-mark main part).
- **[Required–Challenge]** — mandatory assignment requirement (10-mark challenge part; all 4 challenges required).
- **[PRD decision]** — a choice this PRD makes where the assignment allows options (e.g. which AI feature). Not an invention of new scope.
- **[Recommendation]** — non-mandatory suggestion (competitor research / UX). Must not be built at the expense of any [Required] item, and must not be represented to the examiner as a brief requirement.
- **[Optional]** — explicitly optional in the brief (no marks): ratings/reviews, second AI feature, PDF invoice, Bangla/English toggle, dark/light mode.

All monetary values are **BDT**. Dates/districts: farm district and delivery district are each one of the **64 districts of Bangladesh**.

---

## 1. Product Overview

KrishiHaat is a full-stack, role-based platform where **verified farmer groups (Operators)** sell an upcoming harvest directly to **city Buyers** *before it is picked* **[Required–Main]**.

- An Operator posts a **Harvest Batch** (e.g. *"Rajshahi Himsagar Mango, 2,000 kg, harvest on 10 June, BDT 120/kg"*).
- A Buyer pre-orders N kg and pays in full online via **Stripe Checkout**.
- Available kg decreases only after a **validated** payment; at zero the batch is **Sold Out**.
- The Operator fulfils **Open → Dispatched → Delivered** (all batch orders follow); on harvest failure the Operator cancels and paid orders become **Refund Pending**.
- The **Admin** manages the crop master list, verifies operators, manages users, monitors batches/transactions, and sees platform analytics.
- A **Google Gemini AI feature** (key server-only) assists users in-app **[Required–Main]**.
- Operator/Admin statistics come from **MongoDB aggregation** pipelines.

The **5 core application collections** are `users`, `crops`, `batches`, `orders`, and `payments` (BetterAuth's auto session/account/verification collections are not counted). The owner-approved `ai_conversations` (ADR-007) and `reviews` (ADR-015) are explicit extensions; no further application collection is allowed without a superseding ADR. Owner decision recorded in ASSIGNMENT-ANALYSIS §3.2: MongoDB uses the native driver, not Mongoose (see §11.2).

## 2. Problem Statement

**[Required context from brief]** In Bangladesh, mangoes, lychees, aromatic rice, honey and river fish pass through **3–4 middlemen** before reaching a city buyer. Farmers receive a low price; buyers pay more for produce they cannot trace.

KrishiHaat's answer: pre-orders give the farmer known demand and payment before harvest, and the buyer fresh, traceable produce at a fair price straight from the source (`PRODUCT-VISION.md` §2–3).

## 3. Product Goals

| ID | Goal | Source |
|---|---|---|
| OBJ-01 | Farmer groups sell upcoming harvests directly, with demand known in kg **before harvest** | Required–Main |
| OBJ-02 | Farmer groups are **paid before harvest** (payment at pre-order) | Required–Main |
| OBJ-03 | Buyers get fresh, **traceable** produce (farm, district, harvest date visible per batch) at a fair, transparent price | Required–Main |
| OBJ-04 | Trust is enforced structurally: Admin-verified operators only, controlled crop catalogue, server-side pricing, validated payments, no overselling | Required–Main + Challenge |
| OBJ-05 | Fulfilment and failure are visible end-to-end (status tracking; cancel ⇒ Refund Pending) | Required–Main |
| OBJ-06 | Platform is accountable: Admin analytics over users, operators, batches, transactions | Required–Main |
| OBJ-07 | Submission readiness: working production deployment, seed data, test accounts, ≥20 client + ≥12 server meaningful commits, complete README | Required–Main |

No revenue model, growth targets, or numeric business KPIs are defined by the assignment (`PRODUCT-VISION.md` §6, §11; proposed measures in §14.2 are [Recommendation] only).

## 4. Target Users

| Segment | Description (assignment) | See |
|---|---|---|
| Buyers | City buyers purchasing fresh produce in kg; pay online before harvest | PERSONAS.md — Persona 1 |
| Operators | Farmer cooperatives / agro-entrepreneurs with upcoming harvests; must be Admin-verified before selling | PERSONAS.md — Persona 2 |
| Admin | Platform administrator; manages crops, verifies operators, monitors platform | PERSONAS.md — Persona 3 |

## 5. Stakeholders

| Stakeholder | Interest / responsibility in this product |
|---|---|
| Buyers (Users) | Pre-order, pay, track; provide delivery details |
| Operators (farmer groups) | Supply batches; accurate harvest commitments; fulfilment/cancellation |
| Admin (platform owner) | Crop catalogue, operator verification, user management, monitoring/analytics |
| Stripe (external system) | Hosted Checkout Session and signed payment webhooks |
| Google Gemini (external system) | AI inference for the in-app assistant (via server only) |
| BetterAuth / MongoDB Atlas / image host (ImgBB or similar) | Identity, persistence, profile/batch/crop images |
| Examiner / recruiter audience | Evaluates the 60-mark submission: live demo, seed data, test accounts, commits, README, deployment correctness |

## 6. User Roles & Permissions

Roles are stored on `users.role`: `'user' | 'operator' | 'admin'` (default `'user'`). Full matrix in `PERSONAS.md`; normative summary:

| Capability | user (Buyer) | operator | admin |
|---|---|---|---|
| Browse public batches/details | ✅ | ✅ | ✅ |
| Place pre-order & pay | ✅ logged-in only | ❌ (explained in UI) | ❌ (explained in UI) |
| Create/edit/delete batches | ❌ | ✅ own only, **verified only**, rules BR-07/08 | ❌ monitors |
| Batch status transitions | ❌ | ✅ own, state machine BR-06 | ❌ |
| View batch buyer lists | ❌ | ✅ own batches | ✅ via admin views |
| Crop CRUD | ❌ | ❌ | ✅ (delete guard BR-09) |
| Verify operators / manage users | ❌ | ❌ | ✅ |
| See others' orders/payments | ❌ own only | ❌ own batches only | ✅ all |
| Analytics | own stat cards | own stats | platform stats + chart |
| AI feature | ✅ | ✅ | unspecified |

**Registration constraint (BR-13):** self-registration accepts only `user`/`operator` (Operator ⇒ `farmName` required); any other submitted role is saved as `user`. Admin accounts are provisioned outside registration (ASSIGNMENT-ANALYSIS A6).

## 7. Product Scope

### 7.1 In scope — initial release **[Required–Main + Required–Challenge]**

All functional areas FR-AUTH…FR-AI in §8, including: public site (Home, `/batches`, batch details, About), BetterAuth email/password authentication, operator verification flow, profile management, crop CRUD, batch CRUD + fulfilment state machine, server-side search/filter/sort/pagination (Challenge 1+3), pre-order flow, inventory decrement with oversell protection (Challenge 4), Stripe Checkout payments, order tracking, three role dashboards with MongoDB-aggregation analytics, **one** Gemini AI feature, loading/404/toast/empty-state/confirmation UX, seed data, and a correct production deployment. Google OAuth is removed by ADR-011; this is an explicit deviation from the original assignment requirements.

### 7.2 Out of scope

See §13.

### 7.3 Release readiness (definition of "done" for the demo) **[Required–Main]**

Live site looks complete: ≥8 crops, ≥2 verified operators, ≥10 batches (incl. sold-out, dispatched, delivered), a few paid orders in consistent states; working Admin/Operator/User test accounts; no CORS/404/504 or reload errors; Stripe webhooks reach the production server.

## 8. Functional Feature Descriptions

> Reading guide: Priority = required unless marked. "Rules" reference business rules BR-01…BR-14 (ASSIGNMENT-ANALYSIS §7, restated in §11.1). API/middleware specifics are in ASSIGNMENT-ANALYSIS §9–10 and summarised where they are acceptance-relevant.

### 8.1 Authentication & Registration

| ID | Requirement | Priority | Rules |
|---|---|---|---|
| FR-AUTH-01 | Register with Full Name, Email, Password, Phone, District (dropdown of all 64 districts), Account Type (`user`/`operator`). Choosing Operator additionally requires Farm/Group Name. | Main | BR-13 |
| FR-AUTH-02 | Password validation with errors shown under the field: ≥6 characters, ≥1 uppercase, ≥1 lowercase. | Main | — |
| FR-AUTH-03 | Server sanitises role: anything other than `user`/`operator` is saved as `user`; Admin cannot be chosen or self-created. | Main | BR-13 |
| FR-AUTH-04 | Register success → success toast + redirect to own-role dashboard; failure (e.g. duplicate email) → error toast. | Main | — |
| FR-AUTH-05 | Login with email/password + validation; wrong credentials → error toast. | Main | — |
| FR-AUTH-06 | Login with Google via BetterAuth; Google signups default to the `user` role. | Main | AC-008 |
| FR-AUTH-07 | After login: redirect to the page originally requested (e.g. batch details from a gated order attempt), else to own-role dashboard. | Main | — |
| FR-AUTH-08 | Logged-in users accessing `/login` or `/register` are redirected to their dashboard. Wrong-role access to a dashboard route → own dashboard or a Forbidden page. Logged-out access to protected routes → `/login`. | Main | — |
| FR-AUTH-09 | Client obtains a JWT after login and sends `Authorization: Bearer <token>` on every protected API request. | Challenge 2 | — |
| FR-AUTH-10 | BetterAuth runs on the Express server with MongoDB adapter; additional fields `role, phone, district, address, farmName, isVerified` (defaults `role='user'`, `isVerified=false`). | Main | — |

### 8.2 User Profile Management

| ID | Requirement | Priority | Rules |
|---|---|---|---|
| FR-PROF-01 | `/dashboard/profile` (all roles): update Name, Photo, Phone, District, Address; Operators also Farm Name. | Main | — |
| FR-PROF-02 | Email and Role are read-only on the profile. | Main | — |
| FR-PROF-03 | After saving, new name/photo appear in navbar and dashboard topbar **without re-login**. | Main | — |

### 8.3 Operator Verification

| ID | Requirement | Priority | Rules |
|---|---|---|---|
| FR-VER-01 | New operators are saved `isVerified=false`; their dashboard shows the banner: *"Your account is waiting for admin verification. You can create batches after you are verified."* Add-Batch is blocked until verified. | Main | BR-01 |
| FR-VER-02 | Admin can verify and unverify an operator (`PATCH /api/v1/admin/users/:id/verify`, admin-guarded); effect is immediate for batch create/change endpoints. | Main | BR-01 |
| FR-VER-03 | Admin overview shows total operators **and** how many are awaiting verification. | Main | — |

*Unspecified edge:* brief does not state unverify effects on existing batches; PRD assumption (to confirm in AUTHORIZATION design): blocks new writes, existing batches remain visible/fulfillable. Not an acceptance criterion until confirmed. **[PRD decision pending]**

### 8.4 Crop Management (Admin)

| ID | Requirement | Priority | Rules |
|---|---|---|---|
| FR-CROP-01 | Admin full CRUD over crops: `name` (unique), `category` ∈ Fruit/Vegetable/Rice & Grain/Fish/Honey&Dairy/Spice, `image`, `season`, `description`, `isActive` (default true). | Main | — |
| FR-CROP-02 | Add/Edit via modal or page; table shows image, name, category, season, Active/Inactive status. | Main | — |
| FR-CROP-03 | Activate/Deactivate a crop. Inactive crops cannot be used for new batches. | Main | BR-01 |
| FR-CROP-04 | Delete a crop **only if no batch references it**; otherwise reject with error toast (deactivate instead). | Main | BR-09 |

### 8.5 Harvest Batch Management (Operator)

| ID | Requirement | Priority | Rules |
|---|---|---|---|
| FR-BATCH-01 | Verified operator creates a batch: Crop (dropdown of **active** crops), Title, Description, Image, District, Harvest Date (**future date**), Total Kg, Price/kg, Minimum Order kg, Delivery Charge — all numbers positive, form validated. | Main | BR-01, BR-14 |
| FR-BATCH-02 | On create: `status='open'`, `availableKg=totalKg`; `cropName/category` copied from crop; `operatorName/operatorEmail/farmName` copied from session (shown read-only); success toast. | Main | — |
| FR-BATCH-03 | My Batches table: image, title, crop, harvest date, sold/total kg, price/kg, status badge. | Main | BR-10 |
| FR-BATCH-04 | Edit pre-filled form **only while `open`**; `totalKg` cannot be set below kg already sold. | Main | BR-07 |
| FR-BATCH-05 | Delete only when the batch has **no confirmed orders**, behind a confirmation modal. | Main | BR-08 |
| FR-BATCH-06 | Status transitions (owner only): `open→dispatched` (confirmed orders→`dispatched`); `dispatched→delivered` (dispatched orders→`delivered`); `open→cancelled` via Cancel Batch with confirmation modal warning paid orders become Refund Pending (orders→`cancelled`, `paymentStatus→refund_pending`). All other transitions rejected; `delivered`/`cancelled` final. | Main | BR-06 |
| FR-BATCH-07 | Batch buyer list (`/dashboard/operator/my-batches/[id]`): buyer name, phone, delivery district/address, kg, amount, order + payment status; header summary: total orders, kg sold, kg left, revenue for the batch. | Main | BR-10 |

### 8.6 Batch Browsing (public)

| ID | Requirement | Priority | Rules |
|---|---|---|---|
| FR-BROWSE-01 | Home hero: headline about buying straight from the farm, subtitle, CTAs **Browse Harvests** (`/batches`) and **Sell Your Harvest** (`/register`); Motion animation on banner and batch cards. | Main | — |
| FR-BROWSE-02 | Home "Open Harvest Batches": **6 latest** batches with `status='open'` ∧ `availableKg>0`; equal-height/width cards showing image, title, crop name, district, harvest date, price/kg, available kg, farm name, farm-wide average rating and review count (or "No reviews yet"), View Details button. | Main + owner-approved review extension | ADR-015 |
| FR-BROWSE-03 | Home extra sections: "How KrishiHaat Works" (Choose a Harvest → Pre-order in kg → Pay Securely → Delivered After Harvest) + one original themed section (static data allowed). | Main | — |
| FR-BROWSE-04 | `/batches`: all `open` batches in responsive grid (3 cols desktop / 2 tablet / 1 mobile), same card as Home; `availableKg=0` shows **Sold Out** badge and disabled order action; farm-wide average rating/count or "No reviews yet"; friendly empty state when nothing matches. | Main + owner-approved review extension | BR-05, ADR-015 |
| FR-BROWSE-05 | `/batches/[id]`: large image, title, crop + category, description, district, harvest date, price/kg, min order, delivery charge, available/total kg (progress bar), operator summary (farm, name, district), farm-wide rating and latest verified-purchase reviews. Non-existent id → Not Found page. | Main + owner-approved review extension | ADR-015 |
| FR-BROWSE-06 | `/about` public page. Custom `not-found.tsx` (farm-themed illustration + Back to Home) for unknown routes. | Main | — |

### 8.7 Search, Filtering, Sorting, Pagination (Challenge 1 + 3)

| ID | Requirement | Priority | Rules |
|---|---|---|---|
| FR-DISC-01 | Server-side search on `/batches` by batch title or crop name (`search` param → Mongo query, never client `.filter()`). | Challenge 1 | — |
| FR-DISC-02 | Server-side filters: crop category and district. | Challenge 1 | — |
| FR-DISC-03 | Server-side sort dropdown: Price Low→High, Price High→Low, Harvest Date Soonest. | Challenge 1 | — |
| FR-DISC-04 | Search/filter/sort/page values live in URL search params; full reload preserves results. Changing search/filter/sort resets to page 1. | Challenge 1+3 | — |
| FR-DISC-05 | Pagination: **9 batches per page**, Previous/Next + page numbers; backend reads `page`/`limit`, returns page slice **plus total count** (`{batches,total,page,totalPages}`); totals stay correct under any search/filter/sort. | Challenge 3 | — |

### 8.8 Pre-orders

| ID | Requirement | Priority | Rules |
|---|---|---|---|
| FR-ORD-01 | Order gating on batch details: logged-out → `/login` (return after login); Operator/Admin → hidden/disabled with *"Only buyers can place orders."*; Sold Out / not-open / harvest-date-passed → disabled **with the reason shown**. | Main | BR-02 |
| FR-ORD-02 | Order form: Name + Email read-only (session), Phone, Delivery District, Delivery Address, Quantity (kg). | Main | — |
| FR-ORD-03 | Live price summary while typing quantity: `kg × pricePerKg + deliveryCharge = total`. | Main | — |
| FR-ORD-04 | Quantity validated on client **and** server: whole number, ≥ `minOrderKg`, ≤ `availableKg`. | Main | BR-03 |
| FR-ORD-05 | On submit, server recalculates `totalAmount`, creates order `pending`/`unpaid` with unique `tranId`, snapshots batch fields, then starts payment (§8.10). Client-supplied amounts are never trusted. | Main | BR-04, BR-11 |

### 8.9 Inventory Management

| ID | Requirement | Priority | Rules |
|---|---|---|---|
| FR-INV-01 | `availableKg` starts equal to `totalKg` and decreases **only after a validated payment**; pending/failed attempts do not reserve or deduct stock. | Main | BR-05 |
| FR-INV-02 | At `availableKg=0` the batch is Sold Out (badge + ordering disabled) though its `status` remains `open`. | Main | BR-05 |
| FR-INV-03 | Stock decrement at payment validation is **one atomic conditional update** (`status='open' ∧ availableKg ≥ qty`, `$inc` by −qty). Read-modify-write in application code is prohibited. | Challenge 4 | BR-12 |
| FR-INV-04 | Sold kg for a batch = `totalKg − availableKg` (equivalently, Σ confirmed+ order quantities); used in operator/admin tables and summaries. | Main | — |

### 8.10 Stripe Checkout Payments

| ID | Requirement | Priority | Rules |
|---|---|---|---|
| FR-PAY-01 | Protected order endpoint (`POST /api/v1/orders`, `verifyToken+verifyUser`): server validates FR-ORD-04, computes BDT amount, persists order + `tranId`, creates a Stripe Checkout Session with server-derived integer paisa and order metadata. | Main | BR-04, BR-11 |
| FR-PAY-02 | Server returns the Stripe hosted Checkout URL; client redirects the buyer to it. | Main | — |
| FR-PAY-03 | Stripe webhook verifies the signature over the raw body and confirms only when the paid session, metadata, amount, and currency match the saved order. Redirects alone never confirm payment. | Main | — |
| FR-PAY-04 | On verified paid session: save `VALID` payment record; atomically decrement stock (FR-INV-03); order → `confirmed`/`paid`. If stock is no longer available: keep the VALID payment, order → `cancelled`/`refund_pending`, redirect to success page with a "sold out, refund pending" message. | Main + Challenge 4 | BR-05, BR-12 |
| FR-PAY-05 | On verified asynchronous failure or expired Checkout Session: order → `failed`; save `FAILED`/`CANCELLED` payment record; leave stock untouched. | Main | BR-11 |
| FR-PAY-06 | Client result pages show order details and server status; browser redirects alone do not claim payment confirmation. `/payment/cancel` explains that checkout is incomplete and the order remains pending until Stripe confirms payment or the session expires. | Main | — |
| FR-PAY-07 | Test with Stripe test-mode credentials; never trust amounts from the client anywhere in the flow. | Main | BR-04 |

### 8.11 Order Tracking

| ID | Requirement | Priority | Rules |
|---|---|---|---|
| FR-TRACK-01 | Buyer sees only own orders, each with order-status and payment-status badges in consistent colours (FR-BDASH-02). Statuses change only via payment (FR-PAY) and operator fulfilment/cancel (FR-BATCH-06) — never by the buyer. | Main | BR-10 |
| FR-TRACK-02 | `refund_pending` is buyer-visible on cancelled paid orders (harvest-failure cancel and oversell-loser paths), distinct from `failed` (unpaid). | Main | BR-06, BR-12 |

### 8.12 Buyer Dashboard

| ID | Requirement | Priority |
|---|---|---|
| FR-BDASH-01 | `/dashboard/user` overview stat cards: Total Orders, Active Orders (confirmed+dispatched), Total Kg Purchased, Total Spent (BDT). | Main |
| FR-BDASH-02 | `/dashboard/user/orders`: own orders (image, batch title, farm name, kg, total, harvest date, order-status badge, payment badge) + status filter All/Confirmed/Dispatched/Delivered/Cancelled/Failed. | Main |
| FR-BDASH-03 | `/dashboard/user/payments`: own `payments` records (batch/crop, amount, tranId, method, VALID/FAILED/CANCELLED, date). | Main |

### 8.13 Operator Dashboard

| ID | Requirement | Priority |
|---|---|---|
| FR-ODASH-01 | `/dashboard/operator` overview: verification banner if unverified (FR-VER-01); aggregation stat cards — Total Batches, Open Batches, Total Kg Sold, Total Revenue (BDT, Σ VALID payments for this operator's batches). | Main |
| FR-ODASH-02 | `/dashboard/operator/add-batch` — verified-only presentation of FR-BATCH-01/02. | Main |
| FR-ODASH-03 | `/dashboard/operator/my-batches` + `/[id]` — presentation of FR-BATCH-03…07 including status buttons and confirmation modals. | Main |

### 8.14 Admin Dashboard

| ID | Requirement | Priority |
|---|---|---|
| FR-ADASH-01 | `/dashboard/admin` overview: aggregation stat cards — Total Users, Total Operators (+ awaiting-verification count, FR-VER-03), Total Batches, Total Revenue (BDT). | Main |
| FR-ADASH-02 | One chart built from an aggregation (e.g. revenue by crop category or orders per month; Recharts or any chart library). | Main |
| FR-ADASH-03 | `/dashboard/admin/crops` — presentation of FR-CROP-01…04. | Main |
| FR-ADASH-04 | `/dashboard/admin/users` — all users (photo, name, email, role, district, joined, operator verification status), filter by role, Verify/Unverify (FR-VER-02). | Main |
| FR-ADASH-05 | `/dashboard/admin/batches` — read-only all-batches table (operator, crop, harvest date, sold/total kg, status) + status filter. | Main |
| FR-ADASH-06 | `/dashboard/admin/transactions` — all payments (tranId, buyer, operator, crop, amount, method, status, date) + status filter; **total valid revenue** displayed above the table. | Main |

### 8.15 Analytics

| ID | Requirement | Priority |
|---|---|---|
| FR-AN-01 | Operator and Admin overview numbers (FR-ODASH-01, FR-ADASH-01/02) are computed server-side with MongoDB aggregation pipelines (`$match/$group/$sum`), scoped to the caller (operator = own batches/payments; admin = platform). Client-side reduction of fetched rows does not satisfy this requirement. | Main |
| FR-AN-02 | Revenue figures count **VALID payments only**. | Main |

### 8.16 Gemini AI Assistant

| ID | Requirement | Priority |
|---|---|---|
| FR-AI-01 | AI runs server-side in its own module (`modules/ai`); Gemini API key exists only in server `.env`. Client calls the product's own `POST /api/v1/ai/...` endpoint — never Gemini directly. | Main |
| FR-AI-02 | A clear system instruction makes the model act for KrishiHaat (friendly farm-produce assistant) and stay on topic. | Main |
| FR-AI-03 | Where sensible, relevant live DB data (open batches / crop list) is supplied with the prompt so answers reference real platform data. | Main |
| FR-AI-04 | UI shows a loading state while the AI responds and a friendly error message on failure / free-tier limit. | Main |
| FR-AI-05 | Feature is reachable from the navbar or dashboard; README states what the AI feature does. | Main |
| FR-AI-06 | **Committed feature [PRD decision]: Harvest Assistant chatbot for buyers** — answers availability questions and recommends *real open batches* from the database (e.g. "10 kg good mango in Dhaka this month"). Alternatives in the brief (batch-description writer, storage/recipe tips, AI price suggestion) are **[Optional]** unless the owner switches this decision before build. | Main |

### 8.17 Layout, Navigation & Cross-Cutting UX

| ID | Requirement | Priority |
|---|---|---|
| FR-X-01 | Main layout (Navbar+Footer) for public pages; separate Dashboard Layout (collapsible sidebar + topbar with photo/name/role + Home link, role-based sidebar menu) for dashboards. Route table per ASSIGNMENT-ANALYSIS §6. | Main |
| FR-X-02 | Navbar: identical logo/brand style+size on every page; public links Home/Batches/AI Assistant/About; Login+Register when logged out; avatar dropdown (name, role badge, role-correct Dashboard link, Logout) when logged in; sticky, active-route highlight, hamburger on mobile. | Main |
| FR-X-03 | Footer: logo + tagline, quick links, crop categories, contact (email/phone/address), copyright year, social links using the **new X logo**. | Main |
| FR-X-04 | Custom loading/skeleton states on public and dashboard routes; toasts (sonner/react-hot-toast) for register/login/logout, all CRUD, status changes, payments, errors — **no browser alerts**; friendly empty states; confirmation modals before delete/cancel. | Main |
| FR-X-05 | Responsive (mobile/tablet/desktop) public site and dashboards; consistent heading/button/badge styles; uniform card/image sizes; new-X-logo rule; original design (inspiration sites for ideas only). | Main |
| FR-X-06 | Role middlewares (Challenge 2): `verifyToken` → 401 on missing/invalid token, sets `req.user` email; `verifyUser`/`verifyOperator`/`verifyAdmin` → 403 on role mismatch; operator batch create/change additionally requires `isVerified`. Protected data always scoped by token email (BR-10). Endpoint→middleware mapping: ASSIGNMENT-ANALYSIS §9. | Challenge 2 |

### 8.18 Data & Seed Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-DATA-01 | Five core application collections per ASSIGNMENT-ANALYSIS §8.1, plus owner-approved `ai_conversations` (ADR-007) and `reviews` (ADR-015). Reviews have a unique `orderId`; the five core schemas and unique `crops.name`/`orders.tranId` remain unchanged. Native MongoDB driver, per-module accessors and service validation. | Main core; owner-approved extensions |
| FR-DATA-02 | Relationships: crops 1—n batches; operator 1—n batches (`operatorEmail`); batches 1—n orders; buyer 1—n orders (`buyerEmail`); orders 1—n payments and at most one review (`orderId`); reviews copy `batchId`, `buyerEmail`, and `operatorEmail` from the saved order. | Main core; owner-approved review extension |
| FR-DATA-03 | Live seed data: ≥8 crops, ≥2 verified operators, ≥10 batches (some sold out, some dispatched/delivered), a few paid orders — internally consistent (amounts, tranIds, `availableKg` arithmetic, statuses). | Main |

### 8.19 Non-Functional Requirements (summary; detail in ASSIGNMENT-ANALYSIS §13/§15/§17)

| ID | Requirement | Priority |
|---|---|---|
| FR-NFR-01 | Secrets only via env vars: client `.env.local`; server `.env` (MongoDB, BetterAuth, JWT, Stripe, Gemini). Stripe and Gemini keys never in client code/bundle. | Main |
| FR-NFR-02 | Production deployment: no CORS/404/504 errors; no error on reload from any route; logged-in user never bounced to Login on private-route reload; production domain in BetterAuth `trustedOrigins` + server CORS; Stripe webhook endpoint reachable over HTTPS. | Main |
| FR-NFR-03 | ≥20 meaningful client commits + ≥12 meaningful server commits; READMEs with name/purpose/live URL/credentials/features/npm packages. | Main |

### 8.20 Ratings and Reviews — optional assignment feature, owner-approved extension (ADR-015)

| ID | Requirement | Priority |
|---|---|---|
| FR-REV-01 | Only an authenticated buyer may review their own order after it is both `delivered` and `paid`; server derives order, batch, buyer, and farm/operator fields. | Owner-approved extension |
| FR-REV-02 | Accept integer ratings 1–5 and trimmed comments 10–500 characters. A unique MongoDB index permits one review per order; duplicate attempts return a conflict. | Owner-approved extension |
| FR-REV-03 | Public batch list/detail responses include the farm's average rating and count, grouped by `operatorEmail`; no-review farms return 0 and 0, and existing filters/sorts/pagination remain unchanged. | Owner-approved extension |
| FR-REV-04 | Buyer orders show review eligibility/state; public batch details show newest verified reviews with first name + last initial, rating, comment, date, and verified-purchase indicator. Public responses expose no buyer email or full name. | Owner-approved extension |

## 9. User Stories & Acceptance Criteria

> Format: story · linked FRs · testable acceptance criteria (AC). "System" = server-side behaviour unless stated. All criteria are pass/fail observable.

### Authentication, profile & verification

**US-001** — As a buyer, I want to register so that I can pre-order harvests.
*FR-AUTH-01…04, FR-AUTH-10*
- AC-001.1 Given `/register` with district dropdown containing all 64 districts, when a visitor submits valid buyer details, then a `user` account is created, a success toast shows, and the browser lands on `/dashboard/user`.
- AC-001.2 Given a password lacking uppercase (or lowercase, or <6 chars), when submitting, then an inline error appears under the password field and no account is created.
- AC-001.3 Given an already-registered email, when registering again, then an error toast shows and no duplicate account is created.
- AC-001.4 Given registration payloads with role `admin` (or any value besides `user`/`operator`), when submitted, then the stored role is `user`.

**US-002** — As a farmer group, I want to register as an Operator so that I can later sell harvests.
*FR-AUTH-01, FR-VER-01*
- AC-002.1 Given Account Type = Operator, when Farm/Group Name is empty, then submission is blocked with an inline error.
- AC-002.2 Given valid operator registration, then the account is stored `role='operator'`, `isVerified=false`, with the farm name, and the operator dashboard shows the verification banner with Add-Batch blocked.

**US-003** — As a registered user, I want to log in (including Google) so that I can act in my role.
*FR-AUTH-05…09*
- AC-003.1 Given valid email/password, when logging in, then a session/JWT is established and the user lands on their role dashboard (or the originally requested page, AC-003.3).
- AC-003.2 Given wrong credentials, when logging in, then an error toast shows and the user remains on `/login`.
- AC-003.3 Given a logged-out user gated from a batch page to `/login`, when login completes, then they return to that batch page.
- AC-003.4 Given a visitor chooses Google login and completes consent, then a session is established and the user is assigned the default `user` role.
- AC-003.5 Given a logged-in user reloads any private dashboard route, then they stay on that route (no redirect to `/login`).

**US-004** — As any logged-in user, I want to update my profile so my details stay current.
*FR-PROF-01…03*
- AC-004.1 Given `/dashboard/profile`, when a user saves new name/photo/phone/district/address (operator: +farm name), then the values persist and the navbar/topbar show the new name/photo without re-login.
- AC-004.2 Given the profile page, then email and role are displayed read-only and cannot be changed via the UI or payload.

**US-005** — As an Admin, I want to verify operators so that only trusted groups can sell.
*FR-VER-01…03, FR-ADASH-04*
- AC-005.1 Given `/dashboard/admin/users` filtered by role operator, when Admin verifies a pending operator, then their `isVerified` becomes true, the banner disappears for them, and batch creation succeeds for them.
- AC-005.2 Given an unverified operator, when they call a batch-create/change endpoint, then the server responds 403.
- AC-005.3 Given the admin overview, then the operators stat includes the awaiting-verification count matching `role='operator' ∧ isVerified=false`.

### Crops & batches (supply side)

**US-006** — As an Admin, I want to manage the crop catalogue so operators can only sell recognised crops.
*FR-CROP-01…04*
- AC-006.1 Given valid crop data, when Admin creates it, then it appears in the crops table as Active and in operators' Add-Batch crop dropdown.
- AC-006.2 Given a crop name that already exists, when Admin creates/duplicates it, then the create is rejected (unique constraint) with an error.
- AC-006.3 Given a crop referenced by any batch, when Admin attempts delete, then deletion is rejected with an error toast; deactivation succeeds and the crop disappears from Add-Batch choices.
- AC-006.4 Given an inactive crop, when a verified operator submits a batch for it, then the server rejects the create.

**US-007** — As a verified Operator, I want to create a harvest batch so buyers can pre-order it.
*FR-BATCH-01/02, FR-ODASH-02*
- AC-007.1 Given verified operator + active crop + future harvest date + positive numbers, when submitting, then the batch is stored `status='open'`, `availableKg=totalKg`, with crop/operator snapshots, a success toast shows, and the batch is visible on `/batches`.
- AC-007.2 Given a past harvest date or any non-positive number, when submitting, then validation rejects it (client inline + server) and nothing is stored.
- AC-007.3 Given an unverified operator, when opening Add-Batch/submitting, then creation is blocked (UI) and rejected (server 403).

**US-008** — As an Operator, I want to edit/delete my batches safely so I don't break sold commitments.
*FR-BATCH-04/05*
- AC-008.1 Given my `open` batch with 300 of 2000 kg sold, when editing `totalKg` to 250, then save is rejected; to 300+, then save succeeds.
- AC-008.2 Given a `dispatched` batch, when attempting edit via UI or API, then it is rejected.
- AC-008.3 Given a batch with confirmed orders, when attempting delete, then deletion is blocked; given none, delete requires the confirmation modal and then succeeds.

**US-009** — As an Operator, I want to fulfil or cancel a batch so buyers know what happens to their orders.
*FR-BATCH-06/07*
- AC-009.1 Given my `open` batch with confirmed orders, when I Mark Dispatched, then batch = `dispatched` and its confirmed orders = `dispatched`.
- AC-009.2 Given my `dispatched` batch, when I Mark Delivered, then batch and its dispatched orders = `delivered`; any further transition attempt is rejected.
- AC-009.3 Given my `open` batch with paid orders, when I Cancel Batch and confirm the warning modal, then batch = `cancelled`, its paid orders = `cancelled` + `refund_pending`.
- AC-009.4 Given another operator's batch, when I attempt any transition/edit, then the server responds 403/404 and nothing changes.
- AC-009.5 Given `/dashboard/operator/my-batches/[id]`, then buyer rows (name, phone, delivery district/address, kg, amount, statuses) and the header summary (orders, kg sold, kg left, revenue) match that batch's orders.

### Discovery & pre-order (demand side)

**US-010** — As a buyer, I want to browse available harvest batches so that I can select products. *(Assignment example story)*
*FR-BROWSE-01…04*
- AC-010.1 Given the Home page, then the hero CTAs link to `/batches` and `/register`, and the batches section shows exactly the 6 latest `open` batches with `availableKg>0` (or fewer if fewer exist).
- AC-010.2 Given `/batches` on desktop/tablet/mobile widths, then the grid renders 3/2/1 columns with equal-size cards showing image, title, crop, district, harvest date, price/kg, available kg, farm name.
- AC-010.3 Given an `open` batch with `availableKg=0`, then its card on `/batches` shows a Sold Out badge and its order action is disabled.

**US-011** — As a buyer, I want to search, filter, sort and page through batches so I can find a harvest quickly.
*FR-DISC-01…05*
- AC-011.1 Given a search term matching a batch title/crop name, when submitted, then only matching open batches return — computed server-side (verified by API query/response, not client filtering).
- AC-011.2 Given category and district filters, then results satisfy both; given Price Low→High / High→Low / Harvest Soonest, then ordering matches the selection.
- AC-011.3 Given >9 matching batches, then page 1 returns 9 with correct total/totalPages, Next reaches the remainder, and page numbers are shown.
- AC-011.4 Given applied URL params (`?search=…&category=…&district=…&sort=…&page=…`), when the page is fully reloaded, then identical results render; changing any filter/sort/search resets to page 1.
- AC-011.5 Given criteria matching nothing, then a friendly empty state renders (no error, no stale cards).

**US-012** — As a buyer, I want to see a batch's full details so I can decide and order correctly.
*FR-BROWSE-05, FR-ORD-01/02*
- AC-012.1 Given `/batches/[id]` of an existing batch, then image, title, crop+category, description, district, harvest date, price/kg, min order, delivery charge, available/total kg, and operator summary (farm, name, district) are all displayed.
- AC-012.2 Given a non-existent id, then the Not Found page renders.
- AC-012.3 Given a logged-out visitor, when activating Pre-order, then they are sent to `/login` and returned to this batch after login.
- AC-012.4 Given a logged-in Operator/Admin, then ordering is hidden/disabled with the note *"Only buyers can place orders."*
- AC-012.5 Given sold-out, non-open, or past-harvest-date batches, then Pre-order is disabled with the specific reason displayed.

**US-013** — As a buyer, I want to place a pre-order in kg with a clear total so I know exactly what I'll pay.
*FR-ORD-02…05*
- AC-013.1 Given the order form, then Name and Email are read-only from the session; Phone, Delivery District, Delivery Address, Quantity are editable.
- AC-013.2 Given `pricePerKg=120`, `deliveryCharge=60`, when quantity changes to 10, then the live summary shows 10×120+60 = **1260** before submission.
- AC-013.3 Given quantity fractional, below `minOrderKg`, or above `availableKg`, when submitting, then both client and server reject with an error and no order is created.
- AC-013.4 Given a valid submit, then the server stores the order `pending`/`unpaid` with server-computed `totalAmount`, a unique `tranId`, and batch snapshots — even if the client payload carries a tampered total.

### Payment & inventory

**US-014** — As a buyer, I want to pay securely via Stripe Checkout so my pre-order is confirmed.
*FR-PAY-01…04/07, FR-INV-01/02*
- AC-014.1 Given a submitted order, when payment initiates, then the browser is redirected to Stripe Checkout with amount = server `totalAmount` converted to integer paisa and currency BDT.
- AC-014.2 Given a signed paid Checkout event with matching amount/order metadata, then order = `confirmed`/`paid`, a `VALID` payment row exists, batch `availableKg` decreased by exactly `quantityKg`, and the browser lands on `/payment/success` showing batch, kg, amount, tranId.
- AC-014.3 Given an invalid signature or a signed event whose amount/currency/order metadata does **not** match, then the order is **not** confirmed.
- AC-014.4 Given a batch reaching `availableKg=0` via this payment, then it displays Sold Out and further orders are disabled.

**US-015** — As a buyer, I want clear outcomes when payment fails or I leave Checkout so I know the order status.
*FR-PAY-05/06*
- AC-015.1 Given a signed asynchronous failure event, then order = `failed`, a `FAILED` payment row exists, `availableKg` is unchanged, and `/payment/fail` reflects the unconfirmed order with a path to My Orders.
- AC-015.2 Given the buyer leaves Stripe Checkout, then the browser return does not change order/payment/stock state; `/payment/cancel` explains that the order remains pending until payment confirmation or session expiry.

**US-016** — As a buyer who pays for the last kilograms, I want protection against overselling so I'm never confirmed for stock that doesn't exist.
*FR-INV-03, FR-PAY-04 · Challenge 4*
- AC-016.1 Given two buyers paying concurrently for the final kg, then exactly one order becomes `confirmed`/`paid`, the other becomes `cancelled`/`refund_pending` with its VALID payment retained, and `availableKg` never goes below 0.
- AC-016.2 Given the losing buyer, then the success redirect communicates "sold out, refund pending" (not a normal confirmation).

### Tracking & dashboards

**US-017** — As a buyer, I want to track my orders and payments so I know fulfilment progress.
*FR-TRACK-01/02, FR-BDASH-01…03*
- AC-017.1 Given `/dashboard/user`, then the four stat cards equal values computed from my orders/payments (Active = confirmed+dispatched; Spent = Σ paid totals).
- AC-017.2 Given `/dashboard/user/orders` with status filter X, then only my orders in X render, each with correct order/payment badges; another buyer's orders never appear.
- AC-017.3 Given `/dashboard/user/payments`, then every payment attempt of mine appears with tranId, method, status and date.
- AC-017.4 Given operator dispatch/deliver/cancel (US-009), then my order badges update accordingly without any buyer action.

**US-018** — As an Operator, I want overview stats so I can see my sales performance.
*FR-ODASH-01, FR-AN-01/02*
- AC-018.1 Given my batches/orders/payments, then Total Batches, Open Batches, Total Kg Sold, and Total Revenue match server aggregation values scoped to my operator email, with revenue summing VALID payments only.
- AC-018.2 Given another operator's data exists, then none of it appears in my stats.

**US-019** — As an Admin, I want platform analytics and monitoring so I can run the marketplace safely.
*FR-ADASH-01…06, FR-AN-01/02, FR-VER-03*
- AC-019.1 Given platform data, then overview cards (users, operators + pending count, batches, revenue) match aggregation queries; the chart's series equals its source aggregation.
- AC-019.2 Given `/dashboard/admin/transactions`, then all payment rows render with tranId/buyer/operator/crop/amount/method/status/date, status filter works, and the headline total equals Σ VALID amounts.
- AC-019.3 Given `/dashboard/admin/batches` with status filter, then only batches in that status render (read-only: no edit affordances).
- AC-019.4 Given `/dashboard/admin/users` filtered by role, then only that role renders with correct verification flags.

**US-020** — As a logged-in user, I want role-aware navigation and logout so I can move around safely.
*FR-X-01…03, FR-AUTH-08*
- AC-020.1 Given logged-in state, then the navbar avatar dropdown shows name, correct role badge, a Dashboard link to *my* role's dashboard, and Logout; logging out returns to a logged-out navbar (Login/Register visible).
- AC-020.2 Given a wrong-role dashboard URL, then I land on my own dashboard or a Forbidden page — never the other role's data.
- AC-020.3 Given any route, then navbar logo style/size and footer (incl. X logo, year, contacts) are consistent; active nav item is highlighted.

### AI assistant

**US-021** — As a buyer/operator, I want an AI assistant grounded in real batches so I can ask harvest questions in-app.
*FR-AI-01…06*
- AC-021.1 Given the navbar/dashboard AI entry point, when a buyer asks e.g. *"I need 10 kg of good mango in Dhaka this month"*, then the answer references only real currently-open batches (crop/district/price/harvest/available kg consistent with DB) or says none match.
- AC-021.2 Given the network behaviour, then the client calls only the product's `/api/v1/ai/...` endpoint; no call to Google domains and no Gemini key exists in client code/bundle.
- AC-021.3 Given a slow/quota-exceeded/failed AI request, then a loading state was shown and a friendly error (not a crash/blank) results.
- AC-021.4 Given an off-topic prompt, then the assistant declines/redirects to KrishiHaat topics per its system instruction.

### Ratings and reviews (owner-approved extension; assignment-optional)

**US-022** — As a buyer, I want to review a delivered purchase and see verified farm feedback before I order.
*FR-REV-01…04; SRS FR-102…106; ADR-015*
- AC-076 Given my paid order is delivered, when I submit a valid 1–5 rating and comment, then a review is stored from the saved order and the order list changes to Reviewed.
- AC-077 Given an order that is not mine, not delivered, or not paid, when I attempt review submission, then the API rejects it without creating a review.
- AC-078 Given a rating outside 1–5, a non-integer rating, a comment outside 10–500 characters, or client-supplied identity/farm/status fields, then the API rejects the request with field errors.
- AC-079 Given simultaneous duplicate submissions for one order, then at most one review is stored and the other receives a conflict.
- AC-080 Given a batch with reviews, then its public page shows paginated newest verified reviews with only first name + last initial; buyer email and full name never appear in the response.
- AC-081 Given reviews across a farm's batches, then all public cards/details show the exact farm-wide average and review count; a farm without reviews shows 0 and 0 / “No reviews yet”; existing search/filter/sort/pagination results are unchanged.
- AC-082 Given desktop and mobile order history, then only paid delivered orders offer Write a Review, the keyboard-operable dialog shows loading/error/success states, and a successful review immediately changes to Reviewed.

## 10. Acceptance Criteria (Release Gate)

Per-story ACs (§9) are normative. The release additionally passes **all** of:

1. **Deployment:** production client + server reachable; every route (public, dashboard, payment-result) reloads without error; logged-in private-route reload never redirects to `/login`; no CORS/404/504 on exercised flows. (FR-NFR-02)
2. **Payments on production:** Stripe test-mode success/failure and signed webhook delivery against the deployed endpoint (FR-PAY-01…07); oversell race test passes (US-016). A Checkout cancel redirect alone must not change payment/order state.
3. **Challenges:** server-side search/filter/sort + pagination verified via API (US-011); JWT/middleware behaviour 401/403 verified endpoint-by-endpoint per ASSIGNMENT-ANALYSIS §9 (FR-X-06); atomic decrement verified (US-016).
4. **Seed & accounts:** FR-DATA-03 volumes present live; Admin, verified-Operator, Buyer (and ideally pending-Operator) test accounts log in successfully live.
5. **Submission hygiene:** ≥20 client + ≥12 server meaningful commits; `.env.local`/`.env` pattern honoured, Gemini key server-only; READMEs complete (name, purpose, live URL, credentials, features incl. AI, packages). (FR-NFR-01/03)
6. **UX rules:** toasts instead of alerts on all exercised actions; loading states on data routes; empty states and confirmation modals present; 404 page correct. (FR-X-04…06)

## 11. Business Constraints

### 11.1 Business rules (normative summary — BR-01…BR-14)

| ID | Constraint |
|---|---|
| BR-01 | Batch creation requires `isVerified=true` operator **and** `isActive=true` crop. |
| BR-02 | Orders only from `open` batches with unpassed `harvestDate`. |
| BR-03 | `quantityKg`: whole number, ≥ `minOrderKg`, ≤ `availableKg` (client + server). |
| BR-04 | `totalAmount` computed server-side only; client amounts never trusted. |
| BR-05 | `availableKg` decreases only after validated payment; 0 ⇒ Sold Out. |
| BR-06 | Batch transitions: `open→dispatched`, `dispatched→delivered`, `open→cancelled` (orders cascade; cancel ⇒ `refund_pending`); owner-only; terminals final; all else rejected. |
| BR-07 | Batch editable only while `open`; `totalKg ≥` kg sold. |
| BR-08 | Batch deletable only with no confirmed orders. |
| BR-09 | In-use crop cannot be deleted (deactivate instead). |
| BR-10 | Visibility scoped to token identity (buyer: own orders; operator: own batches/orders; admin: all). |
| BR-11 | Orders start `pending`/`unpaid` with unique `tranId`; payment outcome drives confirmation/failure. |
| BR-12 | Oversell protection: single atomic conditional decrement; loser ⇒ `cancelled`/`refund_pending`, VALID payment retained, clear message; stock never negative. |
| BR-13 | Registration roles limited to `user`/`operator`; anything else saved as `user`. |
| BR-14 | New batch harvest date must be future; numeric inputs positive. |

### 11.2 Technical/business constraints

- **Stack:** Next.js App Router + TypeScript client; separate Express server (modular pattern: per-feature route/controller/service/model-equivalent); Tailwind + Motion; BetterAuth (Mongo adapter, `additionalFields`) + JWT role auth; Stripe Checkout (owner-approved replacement, ADR-010); Gemini server-only; MongoDB aggregation for stats.
- **Deviation:** native MongoDB driver instead of Mongoose (owner decision). Equivalent per-module collection layer + TS types + service validation + explicit indexes replace Mongoose models. Risk: examiner expects Mongoose per brief wording — confirm with instructor; document in ADR-002 + README. **[PRD decision — flagged]**
- **Data:** five core collections plus the owner-approved `ai_conversations` and `reviews` extensions (§8.18/FR-DATA-01); currency BDT; phone/district/address are buyer-supplied strings validated for presence/format (district from the 64-list).
- **Evaluation constraints (violations ⇒ 0 per brief):** broken deployment, reload errors, logged-in→Login bounce, unreachable production Stripe webhook, copied/similar-to-course design, missing commit counts, secrets in client/repo.
- **Installed-version realities:** Next 16.5.2 (async props; read bundled docs), Express 5.3, React 19, Tailwind v4 — module patterns from the course may need adaptation (ASSIGNMENT-ANALYSIS §21).

## 12. Dependencies

### 12.1 External dependencies (credentials/access must exist before their features can pass acceptance)

| Dependency | Needed for | Readiness note |
|---|---|---|
| MongoDB Atlas (or MongoDB server) + native driver | All persistence, aggregation, BetterAuth adapter | Connection string/DB name + network access — **open question** (ASSIGNMENT-ANALYSIS §23 Q4) |
| BetterAuth | FR-AUTH-05/10 | Email/password authentication and MongoDB adapter |
| Stripe account | FR-PAY-01…07 | Test-mode secret/webhook keys; supported merchant country and BDT charging eligibility required |
| Google Gemini API | FR-AI-01…06 | API key (server env) + model choice — **open** (Q6) |
| ImgBB (or chosen image host) | Crop/batch/profile images | API key — **open** (Q8) |
| Hosting (client + server) | FR-NFR-02 | Server host undecided; Stripe webhook requires public HTTPS — **open** (Q3) |
| Canonical 64-district list | FR-AUTH-01, FR-ORD-02, FR-BATCH-01 | Single shared client/server list — to be sourced at build (Q12) |

### 12.2 Internal/feature dependencies

Crops must exist (Admin, FR-CROP) before batches (FR-BATCH) → orders (FR-ORD) → payments (FR-PAY) → inventory decrement (FR-INV) → fulfilment (FR-BATCH-06); reviews (FR-REV) depend on a paid delivered order. Operator verification (FR-VER) precedes batch creation. JWT issuance (FR-AUTH-09) precedes protected middlewares (FR-X-06). Aggregation stats (FR-AN/FR-REV) depend on their source collections.

### 12.3 Upstream documents

ASSIGNMENT-ANALYSIS (requirements source), PRODUCT-VISION (scope), PERSONAS (roles), USER-JOURNEYS (flows J1–J9 ↔ stories §9), COMPETITOR-RESEARCH (recommendations only). Downstream: BRD/SRS/acceptance-criteria docs (`docs/02-requirements/`), architecture/API/auth documents (`docs/04-architecture/`), test plan (`docs/08-testing/`).

## 13. Out-of-Scope Features

**Not in initial release [Required-excluded]:**

- Performing the physical harvest/packing/transport — platform tracks statuses; acts are the Operator's.
- Automated refund **payouts** — brief defines `refund_pending` state only; money-return mechanics unspecified (PRODUCT-VISION Assumption A4).
- Cash-on-delivery, pay-later/installments, partial prepayment, price negotiation/bidding, buyer↔operator messaging.
- Cart/multi-vendor checkout, subscriptions/season shares, recurring orders, warehouse inventory beyond batches.
- Quality certification/lab workflows, government schemes, export/multi-currency (BDT only), native mobile apps.
- Commission/subscription billing to operators (no revenue model in brief).

**[Optional] in brief (no marks):** post-delivery ratings/reviews; second AI feature or AI banner images; PDF invoice download; Bangla/English toggle; dark/light mode. **Owner-approved exception (ADR-015):** ratings/reviews are implemented before the §10 gate is recorded as passed. This does not change or waive any §10 release criterion; the other optional features remain deferred until that gate passes.

**[Recommendation] from competitor research (not commitments):** harvest-progress signature emphasis, count+sort transparency, policy-at-decision-point copy, farm-story section from real data — see Appendix A. Adopting any of these must never displace a [Required] item.

## 14. Success Metrics

### 14.1 Assignment success criteria (normative for this submission)

Pass/fail per §10 release gate: all [Required–Main] + [Required–Challenge] FRs accepted (§9 ACs), deployment error-free with the Stripe webhook reachable, seed volumes + working test accounts live, ≥20/≥12 commits, env/README hygiene. Marks: 60 = Main 50 + Challenge 10.

### 14.2 Proposed product metrics **[Recommendation only — not acceptance criteria]**

Definitions (targets TBD by owner; PRODUCT-VISION §11): pre-harvest sell-through per batch; paid-order completion rate; cancellation/refund-pending rate; operator verification latency; repeat-buyer rate; VALID-payment reconciliation vs confirmed totals; analytics correctness spot-checks.

## Appendix A — Recommendations (non-mandatory)

1. **Harvest-progress signature:** sold/total progress bar + harvest-date prominence on cards/details (competitor whitespace; assignment data supports it — supports FR-BROWSE-05's "nice touch" progress bar). [Recommendation]
2. **Decision-point trust copy:** one honest line at order time on pay-before-harvest + failure⇒Refund Pending, worded within Assumption A4 limits. [Recommendation]
3. **No empty trust slots:** show a section only if it has real content (lesson from Khaas sample page). [Recommendation]
4. **Optional brief features** (§13) strictly after the release gate unless a specific owner-approved ADR exception is recorded; ADR-015 is the ratings/reviews exception. [Optional]

## Appendix B — Traceability (summary)

| Assignment area | PRD | Journey |
|---|---|---|
| Layout/nav/footer/home/browse/details/about/404 | FR-BROWSE, FR-X | J2 |
| Auth/register/email + Google login/verification banner | FR-AUTH, FR-VER | J1, J5, J6 (login steps also in J2/J3) |
| Operator approve→batch CRUD/status/buyer list | FR-BATCH, FR-ODASH | J7, J8 |
| Admin crops/users/batches/transactions/analytics | FR-CROP, FR-ADASH, FR-AN | J9 |
| Pre-order rules + inventory | FR-ORD, FR-INV | J2, J3 |
| Stripe Checkout + result pages | FR-PAY | J3 |
| Buyer tracking/dashboards/profile | FR-TRACK, FR-BDASH, FR-PROF | J4 |
| Challenge 1+3 search/pagination | FR-DISC | J2 |
| Challenge 2 JWT/middlewares | FR-AUTH-09, FR-X-06 | all protected steps |
| Challenge 4 oversell | FR-INV-03, FR-PAY-04 | J3 |
| AI (must) | FR-AI | J2 (entry point) |
| Data/seed/env/deploy/commits/README | FR-DATA, FR-NFR | — (release gate §10) |

## Appendix C — Definitions

**Harvest Batch** — one upcoming harvest of one crop offered by one operator, in kg, with a harvest date. **Pre-order** — a buyer's kg commitment paid in full before harvest. **Sold Out** — derived display state (`open` ∧ `availableKg=0`), not a stored status. **Refund Pending** — `paymentStatus` for paid orders whose batch was cancelled or whose stock was lost in the oversell race; payout mechanics out of scope (§13). **Operator** — farmer cooperative/agro-entrepreneur account (role `operator`), sellable only when `isVerified=true`. **tranId** — internal order transaction reference; Stripe Checkout Session and Payment Intent IDs are recorded with the payment.

*Consistency verified against ASSIGNMENT-ANALYSIS §24 checklist and USER-JOURNEYS J1–J9: every assignment-mandated screen, rule (BR-01…14), Challenge 1–4 and submission constraint appears above as a [Required] FR/US/AC; everything else is explicitly [Optional] or [Recommendation].*
