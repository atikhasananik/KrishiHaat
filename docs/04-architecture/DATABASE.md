# Database Architecture — KrishiHaat

| Field | Value |
|---|---|
| Database | MongoDB Atlas · five core application collections + `ai_conversations` (ADR-007) + `reviews` (ADR-015) |
| Version | 1.1 — includes owner-approved review collection and implemented native-driver conventions |
| Inputs | Assignment §Logical Data Design; SRS §8 (FR-060…066); TECHNICAL-RESEARCH F-25…F-30 |
| Persistence layer | Native MongoDB driver with per-module typed collection accessors and service validation (ADR-002 Accepted) |

## 1. Collection Inventory (5 core collections + 2 owner-approved exceptions)

| # | Collection | Owner (writer) | Purpose (one line) |
|---|---|---|---|
| 1 | `users` | BetterAuth (auth) + user service (profile/verify) | Every account: buyer, operator, admin |
| 2 | `crops` | Admin only | Master crop catalogue batches are built from |
| 3 | `batches` | Verified operators (own) | One upcoming harvest offer with live stock |
| 4 | `orders` | Buyers (via API) | One buyer's kg pre-order against one batch |
| 5 | `payments` | Payment service only | One row per payment *attempt* (VALID/FAILED/CANCELLED) |
| 6* | `ai_conversations` | AI service (on successful exchange) | One logged-in user's saved Krishi AI conversation (ADR-007) |
| 7* | `reviews` | Review service (after eligible buyer submission) | One immutable verified-purchase review per delivered order (ADR-015) |

**Outside the count (BetterAuth-managed, per assignment):** `session`, `account`, `verification`, and the JWT plugin's `jwks` collection (F-22). These are infrastructure for auth, never queried by application features except through BetterAuth. `users` **is** BetterAuth's user collection, renamed via `user.modelName: "users"` (AUTHENTICATION.md) and extended with additionalFields — it counts as the 1 application `users` collection, not an extra.

**Design principle — snapshots over joins:** orders/payments carry copied fields (batch title, crop name, prices, emails) captured at creation time (assignment design). This keeps history readable after crops/batches change, keeps hot queries join-free, and reduces multi-document transaction needs. Live joins (`$lookup`) are reserved for the one chart aggregation that needs batch category (INDEXES-AND-QUERIES Q-14).

## 2. Entity-Relationship Overview

```mermaid
erDiagram
    users ||--o{ batches : "operatorEmail (snapshot)"
    users ||--o{ orders : "buyerEmail (snapshot)"
    users ||--o{ reviews : "buyerEmail/operatorEmail (snapshots)"
    crops ||--o{ batches : "cropId → crops._id"
    batches ||--o{ orders : "batchId → batches._id"
    batches ||--o{ reviews : "batchId → batches._id"
    orders ||--o{ payments : "orderId → orders._id"
    orders ||--o{ payments : "tranId (shared key)"
    orders ||--o| reviews : "orderId (unique)"
    users {
        ObjectId _id PK
        string email UK
        string role "user|operator|admin"
        boolean isVerified "operators"
        string farmName ""
    }
    crops {
        ObjectId _id PK
        string name UK
        string category "enum(6)"
        boolean isActive
    }
    batches {
        ObjectId _id PK
        ObjectId cropId FK
        string operatorEmail ""
        double availableKg ""
        string status "open|dispatched|delivered|cancelled"
    }
    orders {
        ObjectId _id PK
        ObjectId batchId FK
        string buyerEmail ""
        string tranId UK
        string status "pending|confirmed|…"
        string paymentStatus "unpaid|paid|refund_pending"
    }
    payments {
        ObjectId _id PK
        ObjectId orderId FK
        ObjectId batchId FK
        string tranId ""
        string status "VALID|FAILED|CANCELLED"

    }
    reviews {
        ObjectId _id PK
        ObjectId orderId UK
        ObjectId batchId FK
        string buyerEmail ""
        string operatorEmail ""
        int rating "1..5"
        string comment "10..500 chars"
    }
```

**Reference style (deliberate):** `cropId`, `batchId`, and `orderId` are **ObjectId references** (existence-checked on write). People are referenced by **email snapshots** (`buyerEmail`, `operatorEmail`) exactly as the assignment specifies — this is the token identity BetterAuth/JWT already carries and the authorization scoping key. Reviews intentionally add no `buyerId`, `operatorId`, or `farmId` references (ADR-015).

## 3. Collection: `users`

**Purpose:** every account (buyer/operator/admin), role and profile; operator farm identity + verification flag. Written by BetterAuth on signup/sign-in; profile/verify writes only via user service.

| Field | Mongo type | Req | Default | Validation / notes |
|---|---|---|---|---|
| `_id` | ObjectId | auto | generated | **[Decision D-DB-1]** Set BetterAuth `advanced.database.generateId:false` so Mongo assigns ObjectIds (assignment: `_id ObjectId`). Verify adapter behaviour at build; if the installed adapter generates string IDs instead, app code must treat `_id` opaquely — orders/payments don't reference it, so impact is contained. |
| `name` | string | ✔ | — | Non-empty (BetterAuth core) |
| `email` | string | ✔ | — | Unique index (adapter-built, F-15); login identity + JWT email claim |
| `image` | string | — | null | URL from image host; may be absent (Google avatar or upload) |
| `role` | string enum | ✔ | `"user"` | ∈ {user, operator, admin}; sanitised at signup (AUTHENTICATION §3.1: only exact `operator` survives; admin impossible via signup) |
| `phone` | string | ✔* | — | *Required by assignment profile; presence enforced in service/hook layer (additionalFields are DB-optional, F-16) |
| `district` | string | ✔* | — | Must ∈ canonical 64-district list (service/hook validation FR-089) |
| `address` | string | — | — | Farm address (operator) / delivery address (user) per assignment semantics |
| `farmName` | string | operator-only | — | Required iff `role='operator'` (hook/service conditional rule) |
| `isVerified` | boolean | operator-only | `false` | Server-owned (`input:false`); only Admin verify endpoint sets true (BR-001). Non-operators: field may be absent/false — never consulted. Super-admin role change resets it to `false` (ADR-005) |
| `createdAt` | date | auto | now | BetterAuth core field |

**BetterAuth-managed fields coexisting on the doc** (emailVerified, updatedAt, provider-linkage internals) are owned by the auth library — application code reads only the fields above. Password material never lives here (credential accounts are BetterAuth's `account` collection, F-18).

**Indexes/Unique:** unique `email` (adapter); compound `{role:1, isVerified:1}` for pending-operator counts/admin filter (INDEXES Q-13).
**Ownership:** token email is the scope key for every user-scoped query. Profile writes ignore payload `email`/`role` (AC-016).

## 4. Collection: `crops`

**Purpose:** Admin-managed master data. Batches reference crops; operators pick from active crops only.

| Field | Type | Req | Default | Validation |
|---|---|---|---|---|
| `_id` | ObjectId | auto | — | |
| `name` | string | ✔ | — | **Unique** (index); trimmed non-empty |
| `category` | string enum | ✔ | — | ∈ Fruit, Vegetable, Rice & Grain, Fish, Honey & Dairy, Spice |
| `image` | string | ✔ | — | URL (host-validated format only) |
| `season` | string | ✔ | — | Free text e.g. "May to July" (assignment) |
| `description` | string | ✔ | — | Non-empty |
| `isActive` | boolean | ✔ | `true` | False ⇒ excluded from new batches (service + dropdown); existing batches unaffected |
| `createdAt` | date | auto | now | |

**Relationships:** referenced by `batches.cropId`. Delete is service-guarded (exists-check on batches, BR-029) — residual race analysed in INDEXES §8.3.
**Important queries:** active list (Q-05), admin all-list (Q-06).

## 5. Collection: `batches`

**Purpose:** one operator's upcoming harvest of one crop with live capacity. The only collection whose numbers change after creation (`availableKg`, status).

| Field | Type | Req | Default | Validation |
|---|---|---|---|---|
| `_id` | ObjectId | auto | — | |
| `cropId` | ObjectId → crops | ✔ | — | Must exist **and** be active at creation (service check) |
| `cropName`, `category` | string | ✔ | copied | Snapshot from crop at creation; not client-supplied |
| `title` | string | ✔ | — | Non-empty |
| `description` | string | ✔ | — | Non-empty |
| `image` | string | ✔ | — | URL |
| `district` | string | ✔ | — | ∈ 64-list (farm location) |
| `harvestDate` | date | ✔ | — | **Future** at creation (service rule BR-014; DB cannot enforce "future" — rechecked at order time BR-002) |
| `totalKg` | number (int) | ✔ | — | > 0; whole kg **[Decision D-DB-2: integer kg everywhere — assignment quantities are whole numbers]** |
| `availableKg` | number (int) | ✔ | `= totalKg` | ≥ 0 always (atomic guard); =0 ⇒ Sold Out display |
| `pricePerKg` | number | ✔ | — | > 0 BDT; stored as given (2dp money rule §9.3) |
| `minOrderKg` | number (int) | ✔ | — | > 0; ≤ totalKg (service sanity) |
| `deliveryCharge` | number | ✔ | — | ≥ 0 BDT flat per order (assignment: positive inputs; 0-charge promo not in scope — **[Decision D-DB-3]** require > 0 to match "all numbers positive" reading; revisit if seed needs free delivery) |
| `status` | string enum | ✔ | `"open"` | ∈ open/dispatched/delivered/cancelled; transitions only via state machine (BR-026) |
| `operatorName`, `operatorEmail`, `farmName` | string | ✔ | from session | Snapshot of verified operator; `operatorEmail` = ownership/scope key |
| `createdAt` | date | auto | now | "Latest" ordering key for Home (Q-02) |

**Derived (never stored):** soldKg = `totalKg − availableKg`; Sold Out = `status='open' ∧ availableKg=0`.
**Ownership:** every operator-scoped query filters `operatorEmail = token email`; mutations re-check owner (FR-023).
**Edit/delete guards:** edit only while open + `totalKg ≥ soldKg` (conditional-update design in INDEXES §7.2); delete only with zero confirmed orders (existence check, races in §8.3).

## 6. Collection: `orders`

**Purpose:** one buyer's pre-order of N kg against one batch, from pending/unpaid to its terminal fulfilment or refund-pending state.

| Field | Type | Req | Default | Validation |
|---|---|---|---|---|
| `_id` | ObjectId | auto | — | |
| `batchId` | ObjectId → batches | ✔ | — | Must exist at creation |
| `batchTitle`, `cropName`, `image`, `harvestDate` | mixed (string/date) | ✔ | copied | Snapshots from batch at order time |
| `operatorEmail`, `farmName` | string | ✔ | copied | From batch (operator scoping + buyer-list display) |
| `buyerName`, `buyerEmail` | string | ✔ | from session | `buyerEmail` = ownership/scope key |
| `buyerPhone`, `deliveryAddress`, `deliveryDistrict` | string | ✔ | form | Non-empty; district ∈ 64-list |
| `quantityKg` | number (int) | ✔ | form | Whole, ≥ batch `minOrderKg`, ≤ batch `availableKg` **at validation/payment time** (BR-003/012) |
| `pricePerKg`, `deliveryCharge` | number | ✔ | copied | Batch values frozen at order time |
| `totalAmount` | number | ✔ | **server-computed** | `quantityKg × pricePerKg + deliveryCharge`, 2dp (§9.3); client value never accepted |
| `status` | string enum | ✔ | `"pending"` | ∈ pending/confirmed/dispatched/delivered/failed/cancelled |
| `paymentStatus` | string enum | ✔ | `"unpaid"` | ∈ unpaid/paid/refund_pending |
| `tranId` | string | ✔ | generated | **Unique**; bounded internal order reference **[Decision D-DB-4: format `KH<base36 time><rand>`]** |
| `createdAt` | date | auto | now | |

**Status coupling (invariant):** `confirmed ⇒ paymentStatus=paid`; `cancelled` (post-payment paths) ⇒ `refund_pending`; `failed` only from payment failure of a `pending` order. Fulfilment statuses mirror the batch (BR-026). No other combinations should be creatable — service enforces; INDEXES §7 patterns use conditional updates so races can't produce them.
**Ownership:** buyerEmail scope (buyer), operatorEmail scope (operator buyer-lists/stats), admin all.

## 7. Collection: `payments`

**Purpose:** Stripe Checkout attempt ledger and revenue reconciliation source.

| Field | Type | Req | Default | Validation |
|---|---|---|---|---|
| `_id` | ObjectId | auto | — | |
| `orderId` | ObjectId → orders | ✔ | — | Must exist |
| `batchId` | ObjectId → batches | ✔ | — | Copied from order |
| `tranId` | string | ✔ | = order's | Matches exactly one order (buyer/admin correlation reference) |
| `provider` | string | ✔ | `"stripe"` | Stripe is the sole supported provider |
| `amount` | number | ✔ | — | Provider-validated amount = order total (checked FR-076) |
| `amountMinor` | integer | ✔ | — | BDT amount in paisa (`amount × 100`), sent to Stripe |
| `currency` | string | ✔ | `"BDT"` | Must match signed Stripe Checkout Session |
| `status` | string enum | ✔ | — | PENDING → VALID, FAILED, or CANCELLED |
| `stripeCheckoutSessionId`, `stripePaymentIntentId` | string | — | — | Unique Checkout Session; Payment Intent when available |
| `stripeEventIds` | string[] | — | `[]` | Signed webhook event IDs used for idempotent processing |
| `stripeReviewRequired`, `stripeReviewReason` | boolean/string | — | — | Set when a signed paid event mismatches the saved order; never auto-confirms |
| `paidAt` | date | — | — | Set once at the `PENDING → VALID` transition; printed as the receipt payment date (legacy VALID rows fall back to `updatedAt`) |
| `buyerEmail`, `operatorEmail`, `cropName` | string | ✔ | copied | History/scoping without joins |
| `createdAt`, `updatedAt` | date | auto | now | Attempt and latest update timestamps |

**Immutability rule:** a Stripe attempt has one `PENDING` row per order and transitions to a final status; no second Stripe attempt/session is created for that order. **Duplicate prevention:** the partial-unique index on `tranId` where `status='VALID'`, unique `{orderId, provider}` and session indexes (INDEXES §4), stored event IDs, conditional order transitions, and transactional stock update make repeated webhooks no-ops.
**Ownership:** buyerEmail scope (buyer history), admin all (transactions audit).

### 7.1 Collection: `ai_conversations` (ADR-007)

**Purpose:** persisted Krishi AI history, one document per client-generated conversation, owned by exactly one account. The sole sanctioned exception to the five-collection rule.

| Field | Type | Req | Default | Validation |
|---|---|---|---|---|
| `_id` | ObjectId | auto | — | |
| `conversationId` | string | ✔ | client UUID | 1–64 chars; unique per `userEmail` |
| `userEmail` | string | ✔ | token email | Scoping key — every query filters by it (BR-030 style) |
| `title` | string | ✔ | derived at write | From first user message, ≤43 chars |
| `messages` | array | ✔ | — | `{role: user\|assistant, content ≤2000, createdAt, intent?, batches?}` transcript (replace-upsert per successful exchange); assistant batch snapshots are bounded to 5 public results and omit account/email fields |
| `createdAt` / `updatedAt` | date | auto | now | List sorted by `updatedAt` desc |

**Ownership:** owner-only reads/deletes (other users' ids ⇒ 404). **Write rule:** successful Groq exchanges and deterministic marketplace no-match/provider-fallback responses are persisted; the write is best-effort (reply still returns on failure; next successful send re-upserts the transcript). Batch-card values are snapshots from answer time; the UI warns that current availability may change and links to the live batch page. Older message documents remain valid without `intent` or `batches`.

### 7.2 Collection: `reviews` (ADR-015)

**Purpose:** immutable, verified-purchase feedback from the buyer on one delivered order. Each order has one `batchId`, so the unique order key also prevents a second review of that purchased batch.

| Field | Type | Req | Default | Validation |
|---|---|---|---|---|
| `_id` | ObjectId | auto | — | |
| `orderId` | ObjectId → orders | ✔ | — | Unique index; order must belong to buyer and be `delivered` + `paid` |
| `batchId` | ObjectId → batches | ✔ | copied from order | Never accepted from the client |
| `buyerEmail`, `operatorEmail`, `farmName` | string | ✔ | copied from order | Email snapshots; `operatorEmail` is the farm-rating group key |
| `reviewerDisplayName` | string | ✔ | derived from order buyer name | First name + last initial only; full name/email are never public |
| `rating` | integer | ✔ | — | 1–5 |
| `comment` | string | ✔ | — | Trimmed, 10–500 characters; rendered as escaped plain text |
| `verifiedPurchase` | boolean | ✔ | `true` | Set only by the service after paid-delivered eligibility checks |
| `createdAt`, `updatedAt` | date | auto | now | Equal on creation; v1 has no edit/delete endpoint |

**Indexes:** unique `{orderId:1}` prevents concurrent duplicate submissions; `{operatorEmail:1}` supports grouped farm averages; `{batchId:1, createdAt:-1, _id:-1}` supports newest-first public review pages (INDEXES-AND-QUERIES §1.7).

## 8. Cross-Cutting Data Rules

### 8.1 Referential integrity (application-enforced — MongoDB has no FKs)
- **Write-time existence checks:** batch create → crop exists+active; order create → batch exists; payment insert → order exists by tranId.
- **Delete guards:** crop delete blocked while any batch references it (BR-029); batch delete blocked with confirmed orders (BR-028). Inactive/deleted parents never rewrite snapshots on children.
- **Orphan risk accepted & bounded:** snapshots mean orphaned references degrade gracefully (history still readable); guards above prevent *new* orphans through the API.

### 8.2 Ownership & scoping keys (recap)
`users`: token email. `batches`: `operatorEmail`. `orders`: `buyerEmail` (buyer) / `operatorEmail` (operator views). `payments`: `buyerEmail` / `operatorEmail` snapshots. `ai_conversations`: `userEmail` (ADR-007). `reviews`: `buyerEmail` for creation ownership, `operatorEmail` for farm aggregates, and `batchId` for public pages. Every protected service query includes its scope predicate.

### 8.3 Money & quantity typing
- Kg quantities: integers (D-DB-2). Prices/totals: JSON numbers in BDT rounded to 2dp at write (service `money.ts`), per assignment "Number" typing; **[Decision D-DB-5]** Decimal128 rejected for v1 (assignment + payload simplicity) — revisit only if rounding defects appear in tests.
- `totalAmount` is never client-influenced (BR-004); stored value is the charging authority.

### 8.4 What is *not* stored
No carts, no sessions-in-app-collections, no audit log collection, or notifications. The five core collections have two owner-approved exceptions: `ai_conversations` (ADR-007) and `reviews` (ADR-015). Any further application collection needs its own superseding ADR. Farm ratings are computed, not materialised.

*Next: `INDEXES-AND-QUERIES.md` — index inventory, query catalogue, atomicity/transaction/consistency analysis.*
