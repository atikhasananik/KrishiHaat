# Inventory Management — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 · Workflow design only (no code) |
| Sources | Assignment (quantity rules, Challenge 4); BRD BR-005/023/025/032; SRS FR-018…021, FR-027…035; DATABASE §5; INDEXES §5–§8; RESEARCH F-26/F-27 |
| Scope note | "Inventory" here is **pre-order capacity per batch**, not warehouse stock. There is no physical stock ledger beyond `availableKg`. |

## 1. Inventory Quantities

| Quantity | Stored? | Definition |
|---|---|---|
| `totalKg` | ✔ on batch | Capacity offered at creation; editable only while `open` and never below sold (BR-007) |
| `availableKg` | ✔ on batch | Remaining sellable kg; starts `= totalKg`; decremented **only** by validated payments; never negative |
| Sold kg | derived | `totalKg − availableKg` (= Σ quantities of paid orders absent edits) — display/stats use the derivation, never a second counter to drift |
| `minOrderKg` | ✔ on batch | Smallest valid order quantity (whole kg) |
| Order `quantityKg` | ✔ on order | Whole number, `minOrderKg ≤ qty ≤ availableKg` at check time |

All kg values are **integers** (DATABASE D-DB-2). Money is separate (price/kg × qty + delivery) and never stored on the batch.

## 2. Whole-Number & Minimum-Order Validation

Applied **twice** (BR-003): client-side for UX (inline errors + live total, SRS FR-029) and server-side as the authority (FR-030). Rules:

- `quantityKg` must be an integer > 0 — fractional/NaN/string-numeric abuse rejected (AC-042 probes: `2.5`, `"10"` handled per JSON typing — accept only true JSON numbers that are integral).
- `quantityKg ≥ minOrderKg` (boundary values tested: min−1 reject, min accept).
- `quantityKg ≤ availableKg` **at order creation** (fast-fail UX) **and again effectively at payment validation** via the atomic guard (§4) — creation-time availability is advisory because stock can vanish during checkout; the guard is authoritative.
- Batch must be `open` with future `harvestDate` for any order to be created (BR-002).

## 3. Lifecycle of Stock

```mermaid
stateDiagram-v2
    [*] --> Available : batch created<br/>availableKg = totalKg
    Available --> Available : pending order created<br/>(no reservation)
    Available --> Available : FAILED/CANCELLED payment<br/>(no change)
    Available --> Decremented : VALID payment<br/>atomic −qty
    Decremented --> SoldOut : availableKg = 0<br/>(display state, status stays open)
    SoldOut --> Decremented : operator edits totalKg up<br/>(open batches only)
    Available --> Frozen : dispatched / delivered / cancelled<br/>(no further orders)
```

Key properties:
- **No reservation on pending:** creating an order (or opening checkout) does not hold stock. Two buyers may both hold `pending` orders against the same final kg; the payment-validation race (§4) decides. This is deliberate (assignment BR-005) and is why oversell protection lives at payment time, not order time.
- **No release path needed:** failed/cancelled payments never deducted, so nothing to restore. Batch cancellation freezes stock as-is (no restock concept — batch is terminal).
- **Edit-up from Sold Out** is the only way availableKg rises: operator raises `totalKg` on an `open` batch (guarded §6.2), which increases available by the same delta (`newAvailable = newTotal − soldKg`) in one conditional update.

## 4. Atomic Conditional Update (the oversell guard)

**Verified mechanism (F-26):** a compound find-and-update executes read+write as one atomic statement server-side; it returns the document or `null` when the filter matches nothing.

**Operation (design statement, not code):** match `{_id: batchId, status:'open', availableKg:{$gte: quantityKg}}`, apply `{$inc:{availableKg: −quantityKg}}`.

| Outcome | Meaning | Order consequence |
|---|---|---|
| Document returned | Stock secured for this payment | Proceed: order → `confirmed`/`paid` |
| `null` | Batch closed **or** insufficient kg at this instant | Order → `cancelled`/`refund_pending`; VALID payment retained; buyer told "sold out, refund pending" (AC-045) |

Concurrency: two simultaneous payments serialise on the batch document; the second sees reduced `availableKg` (or fails the `$gte` guard) — negative stock is structurally impossible. Application-level read-modify-write (read `availableKg`, subtract in JS, save) is **prohibited** (assignment Challenge 4; INDEXES §5).

## 5. Concurrent Purchase Scenarios

| Scenario | Behaviour |
|---|---|
| Two buyers, ample stock | Both atomic decrements succeed sequentially; final available = initial − Σqty |
| Two buyers, last kg (the race) | Exactly one decrement matches; loser → refund-pending path (§4). Both payments may be VALID at the gateway — money evidence retained for the loser (PAYMENT-FLOW §4.3) |
| Same buyer double-clicks Pay / resubmits order form | Client disables submit in-flight (UX); server: second create makes a *second* pending order (distinct tranId) — only payments actually validated decrement. No dedupe key exists at order level by design; **[Recommendation]** UI-level idempotency (disable + ignore duplicate submit-token) to avoid accidental double orders — server remains safe regardless |
| Payment callback + IPN race for same tranId | Payment partial-unique index + conditional order transition make the second arrival a no-op (PAYMENT-FLOW §8) |
| Order create races batch edit (totalKg) | Edit is a conditional update on observed `availableKg` (INDEXES §7.2); order create re-reads batch fresh — worst case buyer gets a clean 400 to retry |
| Order create races batch cancel/dispatch | Order create checks `status='open'` at read; if cancel lands first, create fails 400/404-class; if create lands first (pending exists), cancel cascade leaves `pending` untouched (it never paid) and payment validation's guard (`status='open'`) then fails ⇒ refund-pending-if-paid / failed-if-not — consistent either way |

## 6. Duplicate Submissions & Retries

- **Form double-submit:** UX disable + server tolerance (two pendings, at most the paid ones decrement). No harm to stock invariant.
- **Payment retry after FAILED:** order is terminal `failed` → buyer creates a **new order** (new tranId); no stock interaction. (Retry-reusing-same-order variant is D-ORD-2 in ORDER-LIFECYCLE §2 — whichever is chosen, tranId uniqueness per attempt-charge must hold: re-init same tranId is safe only because gateway-side duplicate validation yields VALIDATED handling, F-33.)
- **Callback/IPN duplicates:** see PAYMENT-FLOW §8 (idempotency keys: `tranId` unique on orders + partial-unique VALID payments).
- **Cascade re-runs:** predicate-based `updateMany` (INDEXES Q-16) — safe to repeat.

## 7. Stock Availability After Payment Validation (ordering guarantees)

Sequence per successful payment (PAYMENT-FLOW §4): **validate with provider → insert VALID payment (deduped by tranId) → atomic decrement → conditional order confirm.** Guarantees:
- Decrement happens **iff** a VALID, amount-matching payment exists (BR-005/045).
- Order confirms **iff** decrement succeeded — no confirmed-without-stock, no decremented-without-confirmation (vanishing-batch branch routes to refund-pending instead).
- Every intermediate crash state is recoverable: payment-row-without-transition replays identically via IPN/callback retry (§8 PAYMENT-FLOW). **[Decision D-INV-1]** no background sweeper in v1; recovery is triggered by notification replay (+ optional admin audit query comparing VALID payments vs order states — reconciliation, PAYMENT-FLOW §9).

## 8. Consistency After Cancellation

| Cancellation source | Stock effect | Order effect |
|---|---|---|
| Batch cancelled by operator (open) | **None** — batch terminal, `availableKg` frozen at whatever remained; no restock, no release | Confirmed → cancelled/refund_pending; pending/failed unchanged |
| Payment failed/cancelled | None (never deducted) | pending → failed |
| Oversell loss (VALID but no stock) | None (guard matched nothing) | pending → cancelled/refund_pending |

There is deliberately **no "release reserved stock" operation** because pending orders never reserved any. The only upward stock adjustment ever is the guarded operator edit (§3).

## 9. Operator Edit Interplay (totalKg)

Edit while `open` only; new `totalKg ≥ soldKg` where `soldKg = totalKg_old − availableKg_observed`; implementation = conditional update keyed on observed `availableKg` + `status='open'` (INDEXES §7.2). Setting `availableKg_new = newTotalKg − soldKg` in the same update keeps the derived invariant exact even if a payment landed between the operator's form load and submit (zero-match → 409 retry, AC-025).

## 10. Verification Hooks

AC-042 (boundaries) · AC-043/044 (no pre-validation deduction) · AC-045 (race, never negative) · AC-046 (sold-out derivation) · AC-025 (edit guard) · AC-029 (cancel leaves stock/orders consistent). Invariant spot-check for tests: for every batch, `availableKg ≥ 0 ∧ availableKg ≤ totalKg ∧ (totalKg − availableKg) = Σ quantityKg over paid orders` (post-edit batches).
