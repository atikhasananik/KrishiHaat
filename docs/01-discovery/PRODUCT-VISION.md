# Product Vision — KrishiHaat

> **Sources:** `docs/01-discovery/ASSIGNMENT-ANALYSIS.md` and the Assignment-10 brief (CAT-0008, 60 marks = Main 50 + Challenge 10).
> **Labelling:** **[Assignment]** = stated in the brief. **[Assumption]** = reasonable inference, *not* stated in the brief — validate before relying on it (see §12). No unapproved features are introduced.

---

## 1. Product Overview

**KrishiHaat** is a farm-to-home **harvest pre-order platform** **[Assignment]**:

- Verified farmer groups (**Operators**) post an upcoming **Harvest Batch** — e.g. *"Rajshahi Himsagar Mango, 2,000 kg, harvest on 10 June, BDT 120/kg"*.
- City **Buyers** pre-order the number of kilograms they want from an open batch and **pay online in full, before harvest**, via **Stripe Checkout** (ADR-010).
- After a validated payment the order is confirmed and the batch's available kg decreases; at zero the batch is **Sold Out**.
- The Operator fulfils the batch **Open → Dispatched → Delivered** and all of its orders follow the same status. If the harvest fails (flood, storm), the Operator cancels the batch and its paid orders become **Refund Pending**.
- The **Admin** manages the crop master list, verifies operators, manages users, monitors all batches/transactions, and views platform analytics.
- A **Google Gemini AI feature** (server-side only, Module 61 pattern) assists buyers/operators inside the app.
- Operator/Admin dashboards show statistics built with **MongoDB aggregation** pipelines.

The platform has three roles — **User (Buyer)**, **Operator (Farmer group)**, **Admin** — and five core application collections: `users`, `crops`, `batches`, `orders`, `payments`. Owner-approved extensions `ai_conversations` (ADR-007) and `reviews` (ADR-015) are separately recorded and do not alter the assignment's five-core requirement.

## 2. Problem Statement

**[Assignment]** In Bangladesh, mangoes, lychees, aromatic rice, honey and river fish pass through **3 to 4 middlemen** before reaching a city buyer. Consequences stated in the brief:

- **Farmers receive a low price** for their produce.
- **Buyers pay more** for produce they **cannot trace** to its source.

**[Assumption]** The brief does not quantify middleman margins, produce spoilage rates, or buyer willingness-to-pay; no such figures are asserted anywhere in these discovery docs.

## 3. Proposed Solution

**[Assignment]** Sell the harvest **before it is picked**, directly from the verified farm group to the city buyer:

1. Admin defines the master **Crop** list (e.g. Himsagar Mango, Lychee, Chinigura Rice, Sundarbans Honey).
2. Admin **verifies** an Operator (only verified operators may post batches).
3. Verified Operator creates a **Harvest Batch** for one active crop: district, harvest date, total kg, price/kg, minimum order, flat delivery charge.
4. Buyer browses open batches, places a **pre-order in kg**, and pays the full amount online through Stripe Checkout.
5. On validated payment: order `confirmed`/`paid`, batch `availableKg` decreases atomically; empty ⇒ Sold Out.
6. After harvest, Operator marks the batch `dispatched`, then `delivered`; orders follow. Harvest failure ⇒ Operator cancels ⇒ paid orders `cancelled` + `refund_pending`.

**[Assignment]** With pre-orders *"the farmer knows the demand and gets paid before harvest, and the buyer gets fresh produce at a fair price straight from the source."*

## 4. Product Vision

**[Assignment-derived]** A trusted direct channel where a city buyer's pre-order finances and de-risks the harvest, and the farmer group sells at a fair, transparent price — with verified producers, traceable batches (farm, district, harvest date), secure online payment, and status tracking from pre-order to delivery.

No fuller vision statement (taglines beyond the brief's suggested hero copy, market sizing, pricing strategy) exists in the assignment; none is invented here.

## 5. Target Audience

**[Assignment]**

| Segment | Who | Defining characteristic in the brief |
|---|---|---|
| Buyers | City buyers purchasing fresh produce in kg | Pay online before harvest; want fresh, traceable produce at a fair price |
| Operators | Farmer cooperatives / agro-entrepreneurs ("farmer groups") | Own upcoming harvests; must be Admin-verified before selling |
| Admin | Platform administrator | Manages crops, verifies operators, manages users, monitors batches/transactions/analytics |

**[Assignment]** Crops span six categories: `Fruit | Vegetable | Rice & Grain | Fish | Honey & Dairy | Spice`. Districts are the 64 districts of Bangladesh (used for farm location and delivery).

**[Assumption]** Buyers/operators have internet access and a device/browser, and the Stripe merchant account supports BDT payment methods in the configured country. The brief never specifies demographics, literacy levels, languages (UI language is unspecified — a Bangla/English toggle appears only as an *optional* extra), or order-size profiles; persona details in `PERSONAS.md` are therefore archetypes, not researched facts.

## 6. Business Objectives

**[Assignment]**

1. Give farmer groups a direct sales channel with **known demand** and **pre-harvest payment**.
2. Give buyers **fresh, traceable** produce at a **fair price** — removing middleman margin and opacity.
3. Maintain trust via **Admin verification of operators**, a controlled crop master list, transparent per-kg pricing ("purchase the harvest straight from the farm").
4. Make fulfilment and failure visible: batch/order status tracking, and **Refund Pending** handling when a harvest fails.
5. Operate the platform accountably: Admin analytics over users, operators, batches and transactions.

**[Assumption]** Revenue model (commission, subscription, delivery markup), growth targets and unit economics are **not defined in the assignment** and are out of scope for this documentation phase; the delivery charge is a flat per-order BDT amount set by the Operator, and all prices are in **BDT**.

## 7. Value Proposition

### 7.1 For Buyers **[Assignment]**
- Pre-order a specific harvest (crop, farm, district, harvest date) instead of anonymous retail produce — traceability to source.
- Freshness: the harvest is **picked after ordering** (pre-order before harvest), at *a fair price straight from the source*.
- Transparent total: `quantityKg × pricePerKg + deliveryCharge`, calculated on the server, paid securely via Stripe Checkout; order/payment history visible in their dashboard.

### 7.2 For Operators (farmer groups) **[Assignment]**
- Sell an upcoming harvest **before picking it**: demand is known in kg before committing the harvest.
- **Paid before harvest** (payment at pre-order), improving cash flow vs selling after harvest through middlemen.
- Direct relationship with buyers per batch (buyer list: name, phone, delivery district/address, kg, amount).
- Platform-provided batch management: create/edit (while open), dispatch/deliver, cancel on failure.

### 7.3 For Admin / Platform **[Assignment]**
- Control over supply quality gates: crop master data (active/inactive) and operator verification.
- Full visibility: all users, batches, transactions; aggregation-based analytics incl. revenue and pending verifications.
- Risk containment: a crop in use cannot be deleted; unverified operators cannot sell; overselling is prevented atomically.

## 8. Core Features

**[Assignment — Main Part, 50 marks]**

| Area | Core features |
|---|---|
| Public site | Navbar (role-aware), Footer, Home (Hero + Motion, 6 latest open batches, How-It-Works 4 steps, one extra themed section), `/batches` grid (3/2/1, Sold Out state), `/batches/[id]` details (+stock progress), `/about`, custom 404 |
| Authentication | BetterAuth (Mongo adapter, `additionalFields`), register with role choice + 64-district dropdown + password rules, email/password + Google login, role-based redirects/guards, unverified-operator banner |
| Pre-order & payment | Buyer-only ordering with reason-gated disabling, live price summary, client+server quantity validation, server-side total, Stripe Checkout with signed webhooks and `/payment/success|fail|cancel` pages |
| Buyer dashboard | Overview stats, My Orders (status filter + badges), Payment History |
| Operator dashboard | Aggregation overview stats, verified-only Add Batch, My Batches (edit/delete/status/buyer-list rules), per-batch buyer list + summary |
| Admin dashboard | Aggregation overview stats + 1 chart, Crops CRUD, Users management + operator verification, All Batches, Transactions |
| Profile | All roles: update name/photo/phone/district/address (+farm name for operators); email/role read-only |
| AI (mandatory, ≥1 feature) | Gemini via server-only API (`modules/ai`), DB-grounded prompts, loading/error states, navbar/dashboard reachable — e.g. Harvest Assistant chatbot recommending real open batches |
| Platform hygiene | Loading/skeleton states, toasts (no alerts), empty states, confirmation modals, seed data (≥8 crops, ≥2 verified operators, ≥10 batches incl. sold-out/dispatched/delivered, paid orders in consistent states), env-var secret management, ≥20 client + ≥12 server meaningful commits, working production deployment |

**[Assignment — Challenge Part, 10 marks, also required]**

1. Server-side search/filter/sort on `/batches` (title/crop search; category + district filters; price/harvest-date sort; URL-persisted).
2. JWT bearer auth with `verifyToken` / `verifyUser` / `verifyOperator` / `verifyAdmin` middlewares (401/403; `isVerified` gate for batch writes; token-email scoping).
3. Server-side pagination on `/batches` (9 per page, page numbers, totals, reset-to-page-1 on filter change).
4. No overselling: atomic conditional stock decrement at payment validation; loser becomes `cancelled`/`refund_pending` with a clear message.

**[Assignment — explicitly optional, no marks]** Rating & reviews; second AI feature (or AI banner images); PDF invoice; Bangla/English toggle; dark/light mode. These are **not** part of the assignment-mandated scope (§10). The owner has separately approved ratings/reviews as a scope extension under ADR-015; that exception does not affect assignment scoring or waive the release gate.

## 9. Product Scope (Initial Release)

**In scope [Assignment + owner-approved changes ADR-010/015]:** everything in §8 — the three-role pre-order marketplace for upcoming harvest batches, online prepayment, batch/order status lifecycle through delivery or cancellation-with-refund-pending, role dashboards with aggregation stats, one grounded AI feature, seed data, and a correct production deployment (client + server, reachable Stripe webhook, reload-safe routes). Ratings/reviews are an owner-approved extension, not an assignment requirement; their own data/API/UI scope is defined in ADR-015.

**[Assignment]** The core data model is exactly five collections (`users`, `crops`, `batches`, `orders`, `payments`); BetterAuth's own session/account/verification collections exist underneath but are not application collections. Owner-approved `ai_conversations` and `reviews` extensions are governed by ADR-007/015. *(Owner decision, recorded in ASSIGNMENT-ANALYSIS §3.2: MongoDB native driver instead of Mongoose — a deviation from the brief's wording.)*

## 10. Out-of-Scope Features (Initial Release)

The following are **not** in the assignment's mandatory scope. Listing them here prevents scope creep; several appear in the brief only as unmarked optionals or not at all.

**Explicitly optional in the brief (no marks, defer):** ratings/reviews; second AI feature / AI banner generation; PDF invoices; Bangla/English toggle; dark/light mode.

**Owner-approved exception (ADR-015):** ratings/reviews are implemented before the release gate is recorded as passed. This does not change or waive any release criterion; all other optional features remain deferred until the gate passes.

**Not specified by the assignment (do not build in initial scope):**
- Physical harvest, packing, transport or last-mile delivery operations themselves — the platform tracks *statuses*; performing the harvest/delivery is the Operator's real-world act.
- Automated refund **payouts** — the assignment defines the `refund_pending` state only; payout execution remains outside the API scope **[Assumption A4, §12]**.
- Cash-on-delivery, pay-later/installments, partial prepayment, negotiation/bidding on price, buyer↔operator messaging/chat.
- Inventory beyond pre-order batches (warehouse stock, recurring subscriptions, standing orders).
- Quality certification/lab testing, government schemes/subsidies, export/international sales, multi-currency (BDT only).
- Native mobile apps (responsive web only).
- Commission/subscription billing between platform and operators (no revenue model is defined in the brief).

## 11. Success Metrics

**[Assignment — readiness criteria only]** The brief defines *completion* checks, not business KPIs: live site complete-looking (seed minima in §8), all test accounts working, every flow demonstrable (open/sold-out/dispatched/delivered batches, paid orders), deployment error-free, commit counts met. No numeric business targets (GMV, conversion, retention) are given.

**[Assumption — proposed measures, definitions only; targets to be set by owner]** If the owner later wants product metrics, the natural candidates derivable from the assignment's own data model are:

| Metric | Definition (from assignment data) | Why it reflects the vision |
|---|---|---|
| Pre-harvest sell-through | Sold kg ÷ total kg per batch before harvest date | Tests "farmer knows demand before harvest" |
| Paid-order completion rate | Delivered orders ÷ confirmed orders | Tests fulfilment reliability |
| Cancellation/refund rate | Cancelled batches & `refund_pending` orders ÷ total | Tests harvest-failure handling |
| Operator verification latency | Time from operator registration → `isVerified=true` | Tests Admin gatekeeping efficiency |
| Repeat purchase rate | Buyers with ≥2 paid orders ÷ buyers with ≥1 | Tests buyer trust/value |
| Revenue integrity | Σ VALID payments reconciled vs confirmed order totals | Tests payment correctness (and oversell guard) |
| Dispute-free deliveries | Delivered orders with no cancellation/refund follow-up | Proxy for traceability trust |

These are proposals for a future measurement phase — **not** assignment requirements and not acceptance criteria for the 60-mark submission.

## 12. Assumptions Register

| # | Assumption | Basis / risk |
|---|---|---|
| A1 | Buyers can browse/pay on a browser through Stripe Checkout; the configured merchant country/account supports BDT. | Owner-approved provider decision ADR-010; eligibility must be verified before live use. |
| A2 | Operators are organised groups able to commit a harvest quantity/date and fulfil dispatch/delivery after harvest. | Implied by "farmer cooperative or agro-entrepreneur" + batch lifecycle; capacity/feasibility checking is out of platform scope. |
| A3 | The stated `harvestDate` is an expected date; orders close on that date. Weather/failure risk remains with the Operator (cancellation path). | Brief: "Expected harvest date; orders close on this date"; cancel-on-failure flow. |
| A4 | `refund_pending` is a terminal *platform state*; actual money movement back to buyers happens outside the defined flows. | Brief defines states and records, no payout endpoint. Confirm before claiming refunds are automated. |
| A5 | Flat per-order `deliveryCharge` (set by Operator) is the only delivery-related charge; no distance/weight-based pricing. | Brief's field definition and total formula. |
| A6 | One Admin existence path: the first admin must be provisioned by seeding/direct DB role assignment, since self-registration of `admin` is blocked. | Follows from BR-13 (role sanitisation). Owner must supply admin credentials for README/submission. |
| A7 | UI language, brand palette/fonts beyond "eye-pleasing contrast, consistent, original" are design-phase decisions, not brief facts. | Brief gives design principles + inspiration links, no brand spec. |
| A8 | Illustrative persona names/details in `PERSONAS.md` are archetypes to aid design, not researched user facts. | Brief defines roles/responsibilities only. |

## 13. Consistency Check

Business terminology is preserved verbatim from the assignment throughout the discovery docs: **Harvest Batch**, **pre-order**, **Operator (Farmer group)**, **availableKg**, **Sold Out**, **Refund Pending**, batch statuses `open/dispatched/delivered/cancelled`, order statuses `pending/confirmed/dispatched/delivered/failed/cancelled`, payment statuses `unpaid/paid/refund_pending`, payment records `VALID/FAILED/CANCELLED`, `tranId`, `pricePerKg/minOrderKg/deliveryCharge` (BDT). Facts vs assumptions are labelled in-line; §10 keeps optional/unspecified features out of the committed scope.
