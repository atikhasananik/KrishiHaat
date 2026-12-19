# Order Lifecycle — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 · Workflow design only (no code) |
| Sources | Assignment §Logical Workflow + Batch Status Rules; BRD BR-016…018, BR-021…050; SRS FR-023…038, FR-074…080; DATABASE §6; INDEXES Q-16 |
| Companions | `PAYMENT-FLOW.md` (money leg), `INVENTORY-MANAGEMENT.md` (stock leg) |

## 1. State Model

An order has **two coupled axes** — fulfilment `status` and `paymentStatus`. Legal combinations are exhaustive below; every other combination is a defect.

| `status` | `paymentStatus` | Meaning | Reachable from |
|---|---|---|---|
| `pending` | `unpaid` | Created, payment not yet validated | Creation (only entry) |
| `confirmed` | `paid` | Validated payment, stock decremented | `pending` + VALID payment (PAYMENT-FLOW §4) |
| `dispatched` | `paid` | Batch dispatched post-harvest | Batch cascade |
| `delivered` | `paid` | Batch delivered | Batch cascade (terminal success) |
| `failed` | `unpaid` | Signed async-failure or session-expiry event | `pending` only (terminal) |
| `cancelled` | `refund_pending` | Paid order loses its batch/stock | Batch cancel, or VALID-but-sold-out oversell loss (terminal) |

**Invariants:** `paid ⇔ status ∈ {confirmed, dispatched, delivered}` · `refund_pending ⇒ status=cancelled` · `failed ⇒ unpaid` · payments never move an order out of a terminal state.

```mermaid
stateDiagram-v2
    [*] --> pending : order created<br/>(unpaid, tranId issued)
    pending --> confirmed : VALID payment<br/>+ stock decrement
    pending --> failed : async_payment_failed / session.expired
    pending --> cancelled : VALID but sold out<br/>(refund_pending)
    confirmed --> dispatched : batch dispatched
    dispatched --> delivered : batch delivered
    confirmed --> cancelled : batch cancelled<br/>(refund_pending)
    dispatched --> cancelled : batch cancelled<br/>(refund_pending) *
    delivered --> [*]
    failed --> [*]
    cancelled --> [*]
```

\* Assignment text names the cascade for `open` batches (confirmed orders → cancelled/refund-pending). Whether a **dispatched** batch can still be cancelled is not specified — **[Decision D-ORD-1]** default: cancel allowed only from `open` (assignment state machine); a dispatched batch must be delivered. If the owner wants dispatched-cancel, add the edge deliberately — do not let it happen by omission.

## 2. Creation (pending/unpaid)

**Preconditions (server-checked, FR-030):** caller role `user`; batch exists, `status='open'`, `harvestDate` future; `quantityKg` integer, `minOrderKg ≤ qty ≤ availableKg`; delivery phone/district/address present.

**Steps:**
1. Load batch; validate (above). Any failure → 400, **nothing written**.
2. Compute `totalAmount = qty × pricePerKg + deliveryCharge` server-side (BR-004); snapshot batch fields; generate unique `tranId` (≤30 chars).
3. Insert order `pending`/`unpaid`. **No stock change yet** (BR-005).
4. Hand off to payment initiation (PAYMENT-FLOW §2) in the same request; return order + gateway URL.

**Failure conditions:** quantity/stock/role violations (AC-040/042); Stripe configuration/API failure → order and payment attempt remain `pending`/`unpaid` for retry. `POST /api/v1/orders/:id/pay` reuses an open session or creates the session for this same order.

## 3. Pending → Confirmed (successful payment)

Entry condition: validated VALID payment **and** atomic stock decrement succeeded (PAYMENT-FLOW §4). Effects, in order: VALID payment row → decrement `availableKg` → conditional order transition `pending→confirmed` + `paymentStatus=paid`. If any step's guard matches zero documents, the later steps must not run as if it succeeded (INDEXES §7.1 ordering).

## 4. Pending → Failed (verified failure / expiry)

Triggers: signed `checkout.session.async_payment_failed` or `checkout.session.expired` webhook (PAYMENT-FLOW §3). Effects: FAILED/CANCELLED payment row; order → `failed`/`unpaid`; **stock untouched**. A Checkout cancel redirect is informational and does not change order/payment state. An abandoned open session remains pending until Stripe's expiry event arrives; a mismatched paid event is flagged for review and never confirms the order.

## 5. Fulfilment Cascades (batch-driven, BR-026)

| Batch transition | Order effect (same operation family, INDEXES Q-16) | Guard |
|---|---|---|
| `open → dispatched` | `confirmed → dispatched` (paid unchanged) | Batch status-conditioned update; orders matched by `batchId ∧ status='confirmed'` |
| `dispatched → delivered` | `dispatched → delivered` | Matched by `batchId ∧ status='dispatched'` |
| `open → cancelled` | `confirmed → cancelled` + `paymentStatus=refund_pending` | Matched by `batchId ∧ status='confirmed'`; `pending`/`failed` orders untouched (nothing paid to refund) |

Cascades are **idempotent**: predicates only match not-yet-moved orders, so re-running after a partial failure converges without duplicates (INDEXES §7.3). Buyer sees each change in tracking (AC-059) with no buyer action.

## 6. Batch Cancellation & Refund Pending

Trigger: operator cancels an `open` batch (harvest failure). Precondition UI: confirmation modal naming the consequence. Effects: batch → `cancelled` (terminal); every `confirmed` order → `cancelled`/`refund_pending` (above table); VALID payment rows **retained** (refund evidence). `refund_pending` is a *state*, not a payout: actual money return is outside assignment scope (BRD BR-038/A4) — operations handle it out-of-band; the platform owes the buyer an accurate, queryable record (admin transactions + buyer history both show it).

Second refund-pending path (no batch cancel): VALID payment arrives after stock exhausted → order created-payment goes merchant-confirmed-money but `cancelled`/`refund_pending` (PAYMENT-FLOW §4.3, AC-045).

## 7. Terminal States & Reversals

`delivered`, `failed`, `cancelled` are terminal for orders. **No reversals exist** in v1: a failed payment never un-fails (buyer places a *new* order — new tranId), a delivered order never reopens, a refund-pending order never returns to confirmed (batch is cancelled/gone). Any admin "fix-up" would be a data migration, not a workflow — deliberately absent.

## 8. Sequence — Happy Path End-to-End

```mermaid
sequenceDiagram
    participant B as Buyer
    participant API as Express (order/payment/batch)
    participant ST as Stripe Checkout
    participant DB as MongoDB
    B->>API: POST /api/v1/orders (JWT)
    API->>DB: insert order pending/unpaid + tranId
    API->>ST: create session (server total in paisa)
    ST-->>API: Checkout URL + session id
    API-->>B: {order, gatewayUrl} → redirect
    B->>ST: completes hosted Checkout
    ST->>API: signed Checkout webhook
    API->>API: verify raw-body signature + session/order/amount
    API->>DB: payment VALID → atomic decrement → order confirmed/paid
    ST-->>B: redirect to /payment/success?tranId=
    Note over API,DB: ... harvest happens ...
    API->>DB: PATCH batch status=dispatched → orders cascade
    API->>DB: PATCH batch status=delivered → orders cascade
    B->>API: GET /api/v1/orders/my (delivered/paid)
```

## 9. Failure-Mode Table (acceptance hooks)

| Failure | Expected observable outcome | AC |
|---|---|---|
| Invalid qty/state at creation | 400, zero writes | AC-042/043 |
| Stripe session creation unavailable | 502; order and payment attempt remain pending/unpaid for retry | AC-047 |
| Browser returns before webhook arrives | Buyer sees pending until signed webhook resolves the order | AC-048 |
| Webhook event arrives twice | Replay is a no-op; one VALID row, one decrement | AC-045/048 |
| Cascade partially fails | Re-run converges (predicates idempotent); no order skipped permanently | AC-027…029 |
| Cancel with pending/failed orders mixed | Only confirmed → refund_pending | AC-029 |
