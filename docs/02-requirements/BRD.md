# Business Requirements Document (BRD) — KrishiHaat

| Field | Value |
|---|---|
| Product | KrishiHaat — Farm-to-Home Harvest Pre-Order Platform |
| Assignment | Assignment-10, Category 0008 (60 marks = Main 50 + Challenge 10) |
| Version | 1.0 — 17 Dec 2026 |
| Sources | Assignment-10 brief; `ASSIGNMENT-ANALYSIS.md`, `PRODUCT-VISION.md`, `PERSONAS.md`, `USER-JOURNEYS.md`, `PRD.md` (all in `docs/01-discovery|02-requirements/`) |

**How to read this document**

- Every business requirement carries a unique **BR-NNN** ID and is written so it can be verified (a **Verification** column states how). Narrative sections (§1–2) contain no hidden requirements.
- Labels: **[Assignment]** = stated in the brief · **[PRD decision]** = a choice made where the brief allows options · **[Assumption]** = reasonable inference, must be validated · **[Recommendation]** = proposed, *not* a requirement of the assignment.
- Business-rule numbering: §6 renumbers the rules formerly called BR-01…BR-14 (ASSIGNMENT-ANALYSIS/PRD) as **BR-019…BR-032**; a mapping column preserves traceability.
- This BRD states *business* obligations (who owes what outcome). *Software* realisation (endpoints, fields, codes) is in `SRS.md`; user-visible acceptance criteria are in `PRD.md` §9–10. No application code is defined here.

---

## 1. Business Background

**[Assignment; payment provider superseded by owner decision ADR-010]** KrishiHaat is a full-stack, role-based platform in which verified farmer groups (**Operators**) sell an upcoming harvest directly to city **Buyers** before it is picked. A buyer pre-orders a number of kilograms, pays online in full through Stripe Checkout, and receives the produce after harvest; the Operator moves each batch Open → Dispatched → Delivered (or cancels it on harvest failure, making paid orders Refund Pending). The **Admin** maintains the crop catalogue, verifies operators, manages users, and monitors batches, transactions and analytics. An AI assistant powered by Google Gemini supports users in-app. The platform serves the Bangladeshi market: prices in BDT, the 64 districts as the location vocabulary, and crops such as Himsagar Mango, Lychee, Chinigura Rice and Sundarbans Honey spanning Fruit, Vegetable, Rice & Grain, Fish, Honey & Dairy, and Spice.

## 2. Business Problem

**[Assignment]** Bangladeshi produce (e.g. mangoes, lychees, aromatic rice, honey, river fish) passes through **3–4 middlemen** before reaching a city buyer. Because of this chain:

1. **Farmers receive a low price** for their harvest.
2. **Buyers pay more** for produce whose **source they cannot trace**.
3. Demand is invisible to the farmer until after harvest: the harvest is picked and sold into the chain without pre-committed buyers, and the farmer is paid late in the chain. *(Stated benefit of the solution: with pre-orders "the farmer knows the demand and gets paid before harvest.")*

No quantitative margin, spoilage or willingness-to-pay figures are given in the assignment; none are asserted here.

## 3. Business Objectives

| ID | Business requirement | Verification |
|---|---|---|
| BR-001 | The business shall let a farmer group offer a *specific upcoming harvest* (crop, district, harvest date, total kg, price/kg) for sale before it is picked. | A verified operator can publish such an offer and it is publicly visible for ordering (PRD US-007/US-010). |
| BR-002 | The business shall give the farmer group **demand certainty before harvest**: committed kilograms are visible per batch (sold kg, buyer list). | Operator buyer-list/summary for a batch with paid orders shows kg sold matching confirmed orders (US-009 AC-009.5). |
| BR-003 | The business shall pay the farmer group's buyers' money **before harvest**: full pre-order amount is collected online at ordering time, not on delivery. | Verified Stripe test-mode webhook produces a VALID payment and order `confirmed/paid` *before* any dispatch exists (US-014). |
| BR-004 | The business shall give buyers **traceable** produce: every purchasable batch identifies its farm group, operator, district and harvest date. | Batch card/details display farm name, district, harvest date (US-010/US-012). |
| BR-005 | The business shall keep pricing **transparent and fair**: total = kg × price/kg + flat delivery charge, shown to the buyer before payment. | Live summary arithmetic matches server total on test orders (US-013 AC-013.2/013.4). |
| BR-006 | The business shall make fulfilment/failure **visible**: buyer can track order state; harvest failure converts paid orders to Refund Pending, never to silent loss. | Tracking journey US-017 shows dispatch/deliver/cancel cascades (US-009, US-015/016). |
| BR-007 | The business shall be **operable and accountable**: Admin can control supply (crops, operator verification) and observe users, batches, transactions and revenue. | Admin journeys US-005/006/019 pass on live seed data. |

## 4. Stakeholder Responsibilities

| ID | Stakeholder | Business responsibility (testable outcome) | Verification |
|---|---|---|---|
| BR-008 | **Buyer (User)** | The buyer shall register truthfully, order only from open unexpired batches in valid kg quantities, pay the full amount online, and supply reachable phone + delivery district/address. | Orders store buyer phone/district/address; invalid-kg orders are rejected (US-013). |
| BR-009 | **Operator (farmer group)** | The operator shall register with a real farm/group name, sell only after Admin verification, publish accurate batch facts (crop, district, future harvest date, kg, price), fulfil dispatched/delivered honestly, and cancel promptly if the harvest fails. | Unverified operators cannot create batches (US-002/US-007 AC-007.3); cascades on cancel (US-009). |
| BR-010 | **Admin (platform)** | The Admin shall maintain the crop catalogue, verify/unverify operators, manage users, and monitor batches/transactions/analytics. | US-005, US-006, US-019. |
| BR-011 | **Stripe (external)** | Stripe Checkout shall host payment collection; signed webhooks shall provide the event data needed for server-side confirmation. The platform shall validate the signature and match session, order, amount, and currency before settlement. | US-014 AC-014.1/014.2; invalid-signature and mismatch cases rejected. |
| BR-012 | **Google Gemini (external)** | The AI provider shall be called only from the server, with platform data supplied per-request; the platform owes users graceful degradation when the provider fails or is quota-limited. | US-021 AC-021.2/021.3. |

## 5. Business Workflows

Each workflow: trigger → business steps → terminal outcomes. (Screen-level steps: `USER-JOURNEYS.md` J1–J9; acceptance tests: `PRD.md` §9.)

| ID | Workflow | Business steps & terminal outcomes | Verification |
|---|---|---|---|
| BR-013 | **Supply onboarding** | Farmer group registers as Operator → account exists unverified, selling blocked → Admin verifies → selling enabled. Terminal: verified operator *or* rejected-attempts-only account. | US-002, US-005. |
| BR-014 | **Catalogue maintenance** | Admin creates crop → operators may batch against it while Active → Admin deactivates (or deletes if unused) → no new batches against inactive/removed crops. Terminal: crop Active/Inactive/deleted-unused. | US-006. |
| BR-015 | **Harvest offering** | Verified operator publishes batch (open, available = total kg) → buyers may pre-order until kg exhausted, harvest date passes, or operator edits/cancels within rules. Terminal per batch: dispatched, delivered, cancelled, or open-but-sold-out. | US-007, US-008, US-010. |
| BR-016 | **Pre-order & prepayment** | Buyer commits kg + delivery details → server prices it → buyer pays full amount through Stripe Checkout → signed, matching paid event ⇒ order confirmed + stock reserved-by-decrement; verified async failure or session expiry ⇒ order failed, no stock change. Leaving Checkout is not a payment result. | US-013…015. |
| BR-017 | **Fulfilment** | Harvest occurs → operator dispatches (orders follow) → operator delivers (orders follow). Terminal: delivered/paid. | US-009 AC-009.1/009.2, US-017. |
| BR-018 | **Harvest failure & refund-pending** | Operator cancels an open harvest (flood/storm class of failure) ⇒ paid orders become cancelled + Refund Pending; separately, a buyer who lost the last-kg payment race likewise ends Refund Pending with VALID payment retained. Terminal: cancelled/refund_pending (money-out mechanics per Assumption A4, §7). | US-009 AC-009.3, US-016. |
| BR-019 | **Oversight & analytics** | Admin inspects users/batches/transactions and aggregation analytics (incl. pending verifications, VALID revenue); operator inspects own sales analytics and buyer lists for fulfilment. Terminal: monitoring actions only — Admin does not fulfil. | US-018, US-019. |
| BR-020 | **AI assistance** | Buyer/operator asks the in-app assistant → answer grounded in live open-batch/crop data, or honest no-match/failure message. Terminal per query: answered-from-data, no-match, or friendly-error. | US-021. |

*(BR-019/BR-020 above are workflow IDs. The business-rule block in §6 starts at BR-021 to keep every ID unique — mapping: BR-021 = old BR-01 … BR-034 = old BR-14.)*

## 6. Business Rules

| ID | Rule (old ID) | Business statement | Verification |
|---|---|---|---|
| BR-021 | (BR-01) | Only Admin-verified operators may create batches; only against Active crops. | US-007 AC-007.3, US-006 AC-006.4. |
| BR-022 | (BR-02) | A buyer may order only from `open` batches whose harvest date has not passed. | US-012 AC-012.5, US-013 AC-013.3. |
| BR-023 | (BR-03) | Ordered quantity must be a whole number of kg, at least the batch minimum, at most available kg — checked by client and server. | US-013 AC-013.3. |
| BR-024 | (BR-04) | The payable total is always computed by the server (`qty × pricePerKg + deliveryCharge`); client-sent amounts are ignored for charging. | US-013 AC-013.4, US-014. |
| BR-025 | (BR-05) | Available kg falls only on validated payment; at zero the batch is Sold Out and unorderable. | US-014 AC-014.2/014.4, US-015. |
| BR-026 | (BR-06) | Batch lifecycle is exactly `open→dispatched→delivered` or `open→cancelled`, owner-operated; orders cascade (confirmed→dispatched→delivered; cancel⇒cancelled+`refund_pending`); delivered/cancelled are final; all other transitions are rejected. | US-009 AC-009.1…009.4. |
| BR-027 | (BR-07) | A batch may be edited only while `open`, and editing may not set total kg below kg already sold. | US-008 AC-008.1/008.2. |
| BR-028 | (BR-08) | A batch may be deleted only if it has no confirmed orders. | US-008 AC-008.3. |
| BR-029 | (BR-09) | A crop referenced by any batch cannot be deleted; it can only be deactivated. | US-006 AC-006.3. |
| BR-030 | (BR-10) | Each actor sees only entitled data: buyer→own orders/payments; operator→own batches and their orders; Admin→all. Entitlement derives from the authenticated identity, never from client-supplied email. | US-017 AC-017.2, US-018 AC-018.2, US-009 AC-009.4. |
| BR-031 | (BR-11) | Every order payment attempt begins as `pending`/`unpaid` with a unique transaction ID; confirmation requires a validated payment. | US-013 AC-013.4, US-014. |
| BR-032 | (BR-12) | The last kilograms cannot be oversold: stock is decremented atomically at validation; the losing paid buyer becomes Refund Pending and is told so; available kg never goes negative. | US-016 AC-016.1/016.2. |
| BR-033 | (BR-13) | Self-registration can create only Buyer or Operator accounts; any other requested role is stored as Buyer. | US-001 AC-001.4. |
| BR-034 | (BR-14) | A new batch's harvest date must be in the future and all numeric batch fields must be positive. | US-007 AC-007.2. |

## 7. Operational Constraints

| ID | Constraint | Verification / note |
|---|---|---|
| BR-035 | All prices, charges and payments are in **BDT**; no other currency is in scope. | Inspect seed/orders/payments currency fields. |
| BR-036 | The delivery charge is a **flat per-order** amount set by the operator on the batch; there is no distance/weight-based delivery pricing in this release. | Total formula checks (US-013). |
| BR-037 | Ordering closes on the batch's expected harvest date; delivery follows harvest (dispatch/deliver by operator). | US-012 AC-012.5; fulfilment US-009. |
| BR-038 | **Refund Pending is a platform state, not a payout mechanism [Assumption A4].** Actual return of money after cancellation/oversell-loss is outside the assignment's defined flows; product copy and acceptance tests must not claim automated payout. | Copy review + US-009/US-016 ACs check state+message only. *Owner to confirm handling.* |
| BR-039 | The first Admin cannot self-register (BR-033); one Admin account **shall** be provisioned before demo and documented for submission **[Assumption A6]**. | Live admin login succeeds (US-019 prerequisites). |
| BR-040 | Locations use the 64-district vocabulary for farm district, buyer district and delivery district; free-text district values are out of scope. | Dropdowns/validation (US-001, US-007). |
| BR-041 | The six crop categories are a fixed business enum (Fruit, Vegetable, Rice & Grain, Fish, Honey & Dairy, Spice); new categories are out of scope. | US-006 AC-006.1. |
| BR-042 | Physical performance (harvesting, packing, transport) is the operator's real-world duty; the platform's obligation is accurate status recording and buyer visibility, not logistics execution. | US-009/US-017 state checks. |
| BR-043 | Demo operability: the live site shall present ≥8 crops, ≥2 verified operators, ≥10 batches across open/sold-out/dispatched/delivered, and paid orders, with working Admin/Operator/Buyer test accounts. **[Assignment seed requirement]** | §8 BR-047 checklist on production. |
| BR-044 | Submission operability constraints (business-facing): separate client/server repositories, ≥20 client + ≥12 server meaningful commits, README per repo naming live URL, test credentials, features (incl. AI) and packages. | Repo/README inspection at submission. |

## 8. Payment & Fulfilment Rules (business level)

| ID | Rule | Verification |
|---|---|---|
| BR-045 | **Prepay in full:** a pre-order is financially committed only by full online payment at ordering time; success is recognised only after signed webhook verification and matching session/order/amount/currency. Browser redirects alone confirm nothing. | US-014 AC-014.2/014.3. |
| BR-046 | **Every attempt is recorded:** each Stripe Checkout attempt leaves a payment record (PENDING, VALID, FAILED or CANCELLED) linked to its order/batch; Stripe session/payment-intent and processed event references are retained where available. | Admin transactions US-019 AC-019.2; buyer history US-017 AC-017.3. |
| BR-047 | **No stock without VALID payment; no confirmation without stock:** confirmation and stock decrement happen together atomically; the oversell loser keeps a VALID record but a Refund Pending order (BR-032). | US-014, US-016. |
| BR-048 | **Verified async failure or Checkout Session expiry ⇒ failed order and unchanged stock; leaving Checkout alone does not imply a failed or cancelled payment.** | US-015 and webhook expiry/failure cases. |
| BR-049 | **Fulfilment cascade:** dispatch/delivery/cancel at batch level moves every affected order identically (BR-026); buyers observe the change without acting. | US-009, US-017 AC-017.4. |
| BR-050 | **Revenue recognises VALID only:** operator and platform revenue figures sum VALID payments; FAILED/CANCELLED attempts contribute zero. | US-018 AC-018.1, US-019 AC-019.2. |

## 9. Business Success Criteria

### 9.1 Assignment-gated criteria (must all pass for submission acceptance)

| ID | Criterion | Verification |
|---|---|---|
| BR-051 | All [Required–Main] and [Required–Challenge] PRD criteria pass (PRD §9 ACs + §10 release gate), including Challenges 1–4. | Test execution per PRD §10. |
| BR-052 | Production deployment is correct: client+server reachable, Stripe test-mode webhook flow completes against the production webhook endpoint, no reload/CORS/404/504 failures, logged-in reloads never bounce to Login. | Production smoke test script (TEST-PLAN). |
| BR-053 | Demo data/account readiness per BR-043 is present on the live site. | Live-site checklist. |
| BR-054 | Evaluation hygiene per BR-044 (repos, commits, READMEs, env-var secret handling incl. server-only Gemini key). | Submission inspection. |

### 9.2 Proposed business measures **[Recommendation — not submission gates]**

The assignment defines no numeric business targets. If the owner later measures the business, the following are proposed from assignment data (`PRODUCT-VISION.md` §11) — each is measurable from the five collections, none is a BR-051…054 gate:

- **BR-055 [Recommendation]** Pre-harvest sell-through per batch = sold kg ÷ total kg before harvest date.
- **BR-056 [Recommendation]** Paid-order completion = delivered ÷ confirmed orders; cancellation/refund-pending rate tracked alongside.
- **BR-057 [Recommendation]** Operator verification latency (registration → verified) and repeat-buyer rate tracked as trust/retention proxies.

*Consistency check: objectives, workflows and rules above reuse only assignment business facts and PRD decisions; the sole flagged unknowns are refund-payout mechanics (BR-038/A4) and first-admin provisioning (BR-039/A6), plus the native-driver deviation carried from PRD §11.2. Software-level counterparts: `SRS.md`.*
