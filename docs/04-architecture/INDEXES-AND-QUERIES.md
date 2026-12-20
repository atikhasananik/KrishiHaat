# Indexes & Queries — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.1 — includes the owner-approved reviews indexes and query shapes (ADR-015) |
| Inputs | SRS FR-008…013 (discovery), FR-034/035 (atomic stock), FR-041 (aggregation); RESEARCH F-18…F-30 |

MongoDB guidance applied (F-28): an index avoids a collection scan but taxes every write; index to the *actual* query shapes below, no speculative indexes beyond §3.

At startup, `ensureIndexes` matches indexes by ordered key specification and
semantic options; the MongoDB index name alone is not treated as a conflict.
An equivalent pre-existing index is reused. Same-key indexes with incompatible
options fail startup without being renamed or dropped. Before a missing unique
index is created, the initializer checks for duplicate keys and fails without
changing data if any exist.

## 1. Index Inventory

### 1.1 `users` (mostly BetterAuth-adapter-built, F-15)

| Index | Keys | Unique | Serves |
|---|---|---|---|
| (adapter) email unique | `{email:1}` | ✔ | Signup dup-prevention (AC-004), login/JWT-email lookups |
| (adapter) session token etc. | — | ✔* | Auth internals (not app queries) |
| role + verified | `{role:1, isVerified:1}` | — | Admin role filter and pending count |
| joined date | `{createdAt:-1, _id:1}` | — | Default admin user ordering |
| name | `{name:1, _id:1}` | — | Name-sorted admin user list |
| role + joined date | `{role:1, createdAt:-1, _id:1}` | — | Role-filtered chronological user list |
| role + name | `{role:1, name:1, _id:1}` | — | Role-filtered name-sorted user list |

### 1.2 `crops`

| Index | Keys | Unique | Serves |
|---|---|---|---|
| `crops_name_uidx` | `{name:1}` | ✔ | FR-014 uniqueness (AC-018) |
| `crops_active_idx` | `{isActive:1, name:1}` | — | Public active list (Q-05) |

### 1.3 `batches` (the hot collection)

| Index | Keys | Unique | Serves |
|---|---|---|---|
| `batches_open_created_idx` | `{status:1, createdAt:-1}` | — | Browse default newest-first (Q-02/Q-03) |
| `batches_open_price_idx` | `{status:1, pricePerKg:1}` | — | Price sorts, both directions (Q-03) |
| `batches_open_harvest_idx` | `{status:1, harvestDate:1}` | — | Harvest-soonest sort (Q-03) |
| `batches_open_category_created_idx` | `{status:1, category:1, createdAt:-1}` | — | Category filter + newest sort (Q-03) |
| `batches_open_district_created_idx` | `{status:1, district:1, createdAt:-1}` | — | District filter + newest sort (Q-03) |
| `batches_operator_idx` | `{operatorEmail:1, createdAt:-1}` | — | My Batches (Q-06), operator stats `$match` (Q-11) |
| operator + status + newest | `{operatorEmail:1, status:1, createdAt:-1}` | — | Status-filtered My Batches |
| operator + category + newest | `{operatorEmail:1, category:1, createdAt:-1}` | — | Category-filtered My Batches |
| operator + harvest date | `{operatorEmail:1, harvestDate:1}` | — | Harvest-date-sorted My Batches |
| operator + price | `{operatorEmail:1, pricePerKg:1}` | — | Price-sorted My Batches |
| operator + title | `{operatorEmail:1, title:1}` | — | Title-sorted My Batches |

Implemented in `utils/ensure-indexes.ts`: public browse is an aggregation (`$match → $sort → $facet`). Regex `search` is unanchored (`/term/i` across title/cropName/farmName) so no index can serve it; the planner scans at current scale. A `$text` index remains a **[Recommendation]** if search semantics ever change from substring to word matching. `{cropId:1}` is not created because no query filters batches by cropId.

### 1.4 `orders`

| Index | Keys | Unique | Serves |
|---|---|---|---|
| `orders_tranid_uidx` | `{tranId:1}` | ✔ | Callback lookup (Q-08), dup-order prevention |
| `orders_buyer_idx` | `{buyerEmail:1, createdAt:-1}` | — | My orders/history (Q-07) |
| `orders_buyer_status_idx` | `{buyerEmail:1, status:1, createdAt:-1}` | — | Status-filtered tracking (Q-07) |
| `orders_batch_idx` | `{batchId:1, createdAt:1}` | — | Buyer list (Q-10), cascades (Q-16) |
| `orders_operator_idx` | `{operatorEmail:1}` | — | Operator-side aggregations if needed |

### 1.5 `payments`

| Index | Keys | Unique | Serves |
|---|---|---|---|
| `payments_tranid_valid_uidx` | `{tranId:1}` **partial** `status='VALID'` | ✔ (partial) | Idempotent confirmation: at most one VALID row per transaction (§4.2) |
| `one_stripe_attempt_per_order` | `{orderId:1, provider:1}` **partial** `provider='stripe'` | ✔ (partial) | One Stripe attempt per Stripe-bound order (ADR-009) |
| `unique_stripe_checkout_session` | `{stripeCheckoutSessionId:1}` sparse | ✔ | Prevents a Checkout Session being linked to multiple payment rows |
| `payments_buyer_idx` | `{buyerEmail:1, createdAt:-1}` | — | Buyer payment history (Q-07b) |
| `payments_status_idx` | `{status:1, createdAt:-1}` | — | Admin transactions filter (Q-15) |
| `payments_operator_idx` | `{operatorEmail:1, status:1}` | — | Revenue aggregations `$match` (Q-11/12) |
| `payments_order_idx` | `{orderId:1}` | — | Order→attempts audit |

### 1.6 `ai_conversations` (ADR-007)

- `{ userEmail: 1, conversationId: 1 }` **unique** — one document per client conversation per owner; backs the replace-upsert.
- `{ userEmail: 1, updatedAt: -1 }` — history list (newest first, limit 20).

### 1.7 `reviews` (ADR-015)

| Index | Keys | Unique | Serves |
|---|---|---|---|
| `one_review_per_order` | `{orderId:1}` | ✔ | One immutable review per order; concurrent duplicate submissions become 409 |
| operator rating group | `{operatorEmail:1}` | — | Farm averages/counts for the farms on a public batch page |
| batch newest reviews | `{batchId:1, createdAt:-1, _id:-1}` | — | Stable, newest-first public review pages |

## 2. Query Catalogue (important queries)

Notation: *match* = filter document; sorts/skips as in SRS. All app queries include their ownership predicate (§8.2 DATABASE).

| ID | Query | Shape | Indexes | Notes |
|---|---|---|---|---|
| Q-01 | Batch by id (details) | match `_id` | `_id` default | 404 on no match (AC-034) |
| Q-02 | Home latest 6 | `GET /batches?availableOnly=true&page=1&limit=6`; match `{status:'open', availableKg:{$gt:0}}`, sort `createdAt:-1`, limit 6 | `batches_open_created_idx` (`{status:1, createdAt:-1}`) | FR-002/AC-031. The opt-in availability predicate runs in MongoDB before pagination; the existing status/createdAt index supplies the newest-first scan, so no additional index is needed. Default public browse omits this predicate and continues to include sold-out open batches. |
| Q-03 | Public list (Challenge 1+3) | match `{status:'open', category?, district?, title/cropName ~ search}` + sort (price±/harvest) + skip/limit 9 + **countDocuments(same match)** | §1.3 set | Search: case-insensitive substring regex `[Recommendation]` starts as regex (correct at demo scale); text index row above is the optimisation path. Filters/sort/total must share ONE match builder (AC-038/039) |
| Q-04 | Batch by crop existence (crop delete guard) | match `{cropId}`, limit 1 | `batches_crop_idx` | Existence only — never load all |
| Q-05 | Active crops | match `{isActive:true}`, sort name | `crops_active_idx` | Dropdowns/public |
| Q-06 | My batches | match `{operatorEmail: token}`, sort `createdAt:-1` | `batches_operator_idx` | Dashboard (FR-020) |
| Q-07 | My orders (+status filter) | match `{buyerEmail: token, status?}`, sort `createdAt:-1` | `orders_buyer_status_idx` | Tracking (FR-036) |
| Q-07b | My payments | match `{buyerEmail: token}`, sort `createdAt:-1` | `payments_buyer_idx` | History (FR-038) |
| Q-08 | Order by tranId | match `{tranId}` | `orders_tranid_uidx` | Buyer/admin correlation and unique order reference |
| Q-09 | Crop in-use check | = Q-04 | `batches_crop_idx` | BR-029 |
| Q-10 | Batch buyer list + summary | match `{batchId}` sort `createdAt:1`; summary = aggregate or in-service fold over the same fetched set (small N) | `orders_batch_idx` | FR-026/AC-030; revenue in summary = Σ amounts where paymentStatus=paid |
| Q-11 | Operator stats | payments: match `{operatorEmail: token, status:'VALID'}` → group sum(amount), sum(qty via orders join or batch sold math) + batches: match operatorEmail → count/open-count | `payments_operator_idx`, `batches_operator_idx` | §5 pipeline P-1; kg-sold from batches (`totalKg−availableKg` sum) avoids joins |
| Q-12 | Admin stats | users count by role + `{role:'operator',isVerified:false}` count; batches count/open count; payments match VALID → sum(amount) | users role + verified, `payments_status_idx` | §5 P-2 |
| Q-13 | Admin users list | match `{role?, name/email ~ search?}`, sort `name|createdAt` with stable `_id` tie-break | §1.1 user indexes | Search is escaped, case-insensitive substring regex; it cannot use a normal B-tree index. Never return auth internals. |
| Q-14 | Revenue by category (chart) | payments VALID → `$lookup` batches on batchId → `$group by batches.category` sum(amount) | `payments_status_idx` + batch `_id` | Only $lookup in the system; payments lack category snapshot by assignment design |
| Q-15 | Admin transactions | match `{status?}`, sort `createdAt:-1` + separate VALID sum for headline | `payments_status_idx` | FR-040 |
| Q-16 | Cascade update | `updateMany {batchId, status:'confirmed'}` → set dispatched (and analogs) | `orders_batch_idx` | §7.3 |
| Q-17 | Pending-operator count | match `{role:'operator', isVerified:false}` count | `users_role_verified_idx` | Admin overview (FR-040) |
| Q-18 | Order by id (owner-scoped result page) | match `{_id, buyerEmail: token}` | `_id` | API-SPEC D-API-8 |
| Q-19 | Farm rating summary | reviews match `{operatorEmail:{$in: distinct page farm emails}, verifiedPurchase:true}` → group by operatorEmail, average rating and count | `reviews_operator_idx` | One grouped query per batch page; not one query per card. No reviews ⇒ `{averageRating:0,totalReviews:0}` |
| Q-20 | Public batch reviews | match `{batchId, verifiedPurchase:true}` sort `{createdAt:-1,_id:-1}` skip/limit | `reviews_batch_created_idx` | Newest verified-purchase reviews; response excludes email/full name |
| Q-21 | Buyer order review state | match `{orderId:{$in: my order ids}}`, project `orderId` | `one_review_per_order` | One batched query for order history, no per-order lookup |
| Q-22 | Krishi AI marketplace search | match `{status:'open', availableKg:{$gt:0}, title/cropName ~ terms, category?, district?, pricePerKg?, harvestDate?}`; sort by price or harvest date; limit 5 | Existing batch status/price/category/district/harvest indexes where usable | Product terms are escaped case-insensitive regexes, so substring/name filtering may scan at current scale; no speculative index is added. A single grouped farm-rating aggregation is run for the matched farms. |

## 3. Aggregation Pipelines (design shapes)

| ID | Pipeline | Stages (in order) | Output |
|---|---|---|---|
| P-1 | Operator revenue (Q-11) | `$match {operatorEmail, status:'VALID'}` → `$group {_id:null, revenue:{$sum:'$amount'}, payments:{$sum:1}}` | Total revenue |
| P-2 | Admin revenue + volume (Q-12) | `$match {status:'VALID'}` → `$group {_id:null, revenue:{$sum:'$amount'}}`; counts via separate countDocuments per collection | Headline totals |
| P-3 | Revenue by category (Q-14) | `$match VALID` → `$lookup` batches (batchId) → `$unwind` batch → `$group {_id:'$batch.category', revenue:{$sum:'$amount'}}` → `$sort revenue:-1` | Chart series |
| P-4 | Orders per month (chart alt) | orders `$match buyer/operator scope` → `$group {_id:{$dateToString…month}, orders:{$sum:1}, kg:{$sum:'$quantityKg'}}` | Monthly series (alternative to P-3; pick one for UI) |
| P-5 | Farm ratings (Q-19) | reviews `$match {operatorEmail:{$in: page emails}}` → `$group {_id:'$operatorEmail', averageRating:{$avg:'$rating'}, totalReviews:{$sum:1}}` | Farm summary attached to public batch response |

Rules: aggregations run **server-side only** (FR-041); `$match` always first with the scope predicate so indexes apply; never `$group` an unscoped collection in operator endpoints.

## 4. Preventing Duplicates

| Risk | Mechanism |
|---|---|
| Duplicate crop name | Unique index `crops_name_uidx` → duplicate-key error → 409 (FR-062). Note F-31 lesson: uniqueness holds only once the index exists — create indexes **before** seed/prod traffic. |
| Duplicate email | BetterAuth adapter unique index on `user.email` (F-15) + app-level error mapping. |
| Duplicate tranId (order) | Generated ID (time+random, ≤30 chars) + unique `orders_tranid_uidx`; collision ⇒ regenerate once, then 500 (astronomically unlikely). |
| Duplicate VALID payment (webhook redelivery) | Partial-unique `payments_tranid_valid_uidx`, stored Stripe event IDs, and effects guarded by transaction + conditional order transition (§7.1): replay is a no-op. |
| Duplicate review | Unique `reviews.orderId` index; duplicate-key errors, including races, map to 409. |
| Duplicate crop/batch creation on double-submit | Client disables submit during flight (UX) + server uniqueness where applicable; batch has no natural unique key — double-create yields two batches (acceptable; documented behaviour, not corruption). |

## 5. Preventing Overselling — Atomic Inventory (Challenge 4 core)

Single-document atomicity is sufficient and required (F-26/F-29): decrement iff `{_id, status:'open', availableKg:{$gte:qty}}` matches, applying `{$inc:{availableKg:-qty}}` in the **same** operation.

```mermaid
flowchart TD
    A[Signed paid Checkout event] --> B{Payment row transition<br/>event-id + status guard}
    B -->|duplicate VALID| Z[Already processed → ack, stop]
    B -->|inserted| C{Atomic decrement<br/>matches open ∧ avail ≥ qty?}
    C -->|yes| D[Order pending→confirmed/paid<br/>conditional transition]
    C -->|no match = sold out| E[Order pending→cancelled/refund_pending<br/>VALID payment retained]
    D --> F[Done]
    E --> F
```

`availableKg` can never go negative because the guard and the increment are one server-side operation — concurrent buyers serialise on the document. Order-transition writes use status-conditioned updates (`{ _id, status:'pending' }`) so replayed webhook events can't re-drive effects (§7.1).

## 6. Pagination Performance

- **Pattern:** `find(match).sort().skip((page-1)*limit).limit(limit)` + `countDocuments(match)` (brief's own Challenge-3 shape) — one shared match-builder for page+total (Q-03).
- **Cost honesty:** skip cost grows with depth; at assignment scale (tens–hundreds of batches) this is immaterial. **[Recommendation]** keyset pagination (`createdAt/_id` cursor) only if catalogues grow — out of assignment scope, do not build now.
- **Sort+index alignment:** the §1.3 index set gives each mandated sort an index-led path for the common unfiltered case; combined filter+sort may fall back to filtering then in-memory sort of the matched subset — correct, just less elegant; acceptable at scale, noted for the examiner.
- **Home (Q-02)** is a bounded limit-6 query, never a full-list fetch (NFR-009).

## 7. Consistency & Transaction Boundaries

### 7.1 Payment confirmation (multi-write, transactional and idempotent)
Stripe settlement uses one MongoDB session transaction for payment status, conditional stock decrement, and order transition. The service records each Stripe event ID on the payment; a repeated event is a no-op, while conditional order/payment updates protect against distinct duplicate events. The deployment must support MongoDB transactions (Atlas replica set). A transaction abort leaves all three records unchanged so Stripe can safely retry delivery.

### 7.2 Batch edit vs concurrent payment (totalKg race)
Edit rule `totalKg ≥ sold` reads `totalKg − availableKg`. Race: payment decrements between read and edit-write ⇒ stored total could dip below true sold. **Guard:** conditional update filtered on the observed `availableKg` value (`{_id, availableKg: <observed>, status:'open'}`) setting new `totalKg`; zero-match ⇒ re-read and return 409 "batch changed — retry". Same pattern protects status transitions (filter on current status).

### 7.3 Fulfilment cascades (batch + many orders)
`updateMany` with status predicate (Q-16) is the mechanism. Partial-failure window without transaction: batch flipped, some orders not — mitigated by predicate idempotency (safe to re-run: only still-`confirmed` orders match). **[Decision D-DB-7]** default = idempotent conditional `updateMany` (single-doc-atomic per order, retry-safe); transaction wrapper optional per §7.1 topology decision — both accepted by AC-027…029 tests (assert final states, then assert re-run is a no-op).

### 7.4 Derived-state consistency
Sold-kg and Sold-Out are **derived** from stored fields (DATABASE §5) — nothing to reconcile. Snapshots may diverge from live parents after edits (intended history semantics, §8.1 DATABASE).

## 8. Referential Integrity & Race Register

| # | Race / integrity risk | Mitigation in this design | Residual |
|---|---|---|---|
| R-1 | Crop delete concurrent with batch create on that crop | Delete path: existence check then delete; create path: re-check crop active at insert time. Window remains (check-then-act across collections) | **[Accepted]** — worst case: batch references an inactive/deleted crop name snapshot (display unaffected); no dangling-data corruption. Stronger option (transaction spanning create+check) only under D-DB-6 topology |
| R-2 | Batch delete concurrent with order create | Delete allowed only with zero confirmed orders; order create re-validates batch `open`+stock at insert; delete uses conditional `{status:'open'}` + recheck | Orphan order possible only if delete lands between order's checks — order still references snapshot data; operator-visible. Accepted for v1 |
| R-3 | Double-dispatch / illegal transition race | All transitions are status-conditioned updates (§7.2 pattern) → loser gets zero-match ⇒ 409 | None material |
| R-4 | Oversell | §5 atomic guard | None (Challenge 4) |
| R-5 | Duplicate settlement via Stripe webhook replay | Stored event IDs + transaction + conditional transition (§7.1) | None material |
| R-6 | Email identity drift (user changes email) | Email change is out of assignment scope (profile email read-only FR-042); scoping keys stable | None in scope |

## 9. Topology Note

Transactions (BetterAuth adapter `client`, optional app transactions §7) require a **replica set or sharded cluster** (F-14/F-29); Atlas default clusters qualify. **[Action at build]** confirm the actual cluster topology before enabling any transaction-dependent code path; the guard-based designs (§5/§7) must pass acceptance tests *without* transactions so the demo never depends on this check.
