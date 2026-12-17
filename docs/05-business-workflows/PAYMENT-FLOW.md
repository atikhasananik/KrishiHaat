# SSLCommerz Payment Flow — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 · Workflow design only (no payment code) |
| Provider evidence | Official SSLCommerz v4 documentation excerpts (TECHNICAL-RESEARCH SRC-25…27, F-32…F-35). Direct site fetch failed during research — provider specifics below are search-index evidence from official domains and **must be re-verified against the sandbox console at build**. |
| Companions | `ORDER-LIFECYCLE.md`, `INVENTORY-MANAGEMENT.md` (atomic decrement §4 there) |

**Non-negotiable rules (assignment):** never trust a browser redirect as proof of payment · never trust client-provided amounts · only validated payments confirm orders and trigger inventory deduction.

## 1. Flow Overview

```mermaid
sequenceDiagram
    participant B as Buyer browser
    participant API as Express (order/payment)
    participant SC as SSLCommerz
    participant DB as MongoDB
    B->>API: POST /api/v1/orders (JWT) {batchId, qty, delivery…}
    API->>API: validate batch/qty · compute total server-side
    API->>DB: INSERT order pending/unpaid + tranId (unique)
    API->>SC: POST gwprocess/v4/api.php (init session)
    SC-->>API: GatewayPageURL + sessionkey
    API-->>B: {order, gatewayUrl}
    B->>SC: 302 → hosted checkout, pays (sandbox)
    SC-->>B: browser redirect POST /api/v1/payment/success|fail|cancel
    SC->>API: POST /api/v1/payment/ipn (server-to-server, may precede browser)
    API->>SC: GET validator/api/validationserverAPI.php?val_id=
    SC-->>API: status VALID/VALIDATED/INVALID + amount/tran_id/card_type
    alt VALID and amount+tran match order
        API->>DB: INSERT payment VALID (partial-unique tranId)
        API->>DB: atomic decrement (guard: open ∧ avail ≥ qty)
        alt decrement matched
            API->>DB: order → confirmed/paid (conditional on pending)
        else sold out meanwhile
            API->>DB: order → cancelled/refund_pending (payment kept)
        end
    else FAILED / CANCELLED / EXPIRED / UNATTEMPTED / invalid
        API->>DB: INSERT payment FAILED/CANCELLED · order → failed (if pending)
    end
    API-->>B: 302 → client /payment/success|fail|cancel?tranId=…
```

## 2. Payment Initialization

**Endpoint:** `POST /api/v1/orders` (JWT `verifyUser`) creates the order *and* initiates payment in one server flow (API-SPEC §5/§8).

1. Validate order rules (INVENTORY §2); compute `totalAmount` server-side (BR-004).
2. Persist order `pending`/`unpaid` with fresh `tranId` — **before** calling the provider, so every gateway session maps to a stored order.
3. Call init: `POST https://sandbox.sslcommerz.com/gwprocess/v4/api.php` (sandbox; live host from env at go-live) form-encoded with:
   - Credentials: `store_id`, `store_passwd` (server env only).
   - Money: `total_amount` (server total, BDT), `currency='BDT'`, `tran_id` (≤30 chars, unique per order).
   - `product_category` (mandatory in v4 docs — e.g. `agriculture`/`grocery` **[build-time value]**).
   - URLs (all on the **deployed server** in prod): `success_url`, `fail_url`, `cancel_url`, plus `ipn_url` (§7).
   - Customer/shipping: `cus_name/email/phone/address…`, `ship_*` from the order's delivery fields.
4. On success response: return `{order, gatewayUrl}`; client redirects the browser to `GatewayPageURL`. On provider error/timeout: **502 to client**, order remains `pending` (retry-or-abandon per ORDER-LIFECYCLE D-ORD-2); no payment row, no stock change.

**Amount constraints from provider docs (F-32):** `total_amount` range 10.00–500,000.00 BDT. Orders below 10 BDT cannot be gateway-charged — seed pricing/min-order must keep real orders ≥ 10 BDT (flagged for seed audit AC-073).

## 3. Unique Transaction ID

- Generated server-side per order (format per DATABASE D-DB-4, ≤30 chars), stored on the order, sent as `tran_id`, echoed by every callback/IPN/validation response.
- **Uniqueness enforced twice:** unique index on `orders.tranId` (DB) + provider treats it as the merchant's order key. It is the join key for *all* payment processing — callbacks never trust a client-supplied order id when `tranId` is present.
- Retries: a failed order is terminal; a new purchase = new order + new tranId (ORDER-LIFECYCLE §7). Same-order re-init (if D-ORD-2 chooses it) reuses tranId and relies on VALIDATED handling (§4).

## 4. Success Callback & Validation (the only confirmation path)

Browser `POST /api/v1/payment/success` (form: `val_id, tran_id, amount, status, card_type, …`) is a **hint, not proof**. Processing, shared verbatim with IPN (§7):

1. **Extract** `val_id` + `tran_id` from the POST. Load order by `tranId`; unknown ⇒ record nothing, redirect to fail page with generic message (never leak internals).
2. **Validate remotely:** `GET validator/api/validationserverAPI.php?val_id=…&store_id=…&store_passwd=…&format=json` (sandbox host; env-switched live host). Per official docs this endpoint's status **must be checked before updating the database**: `VALID` = successful; **`VALIDATED` = successful but already validated once** (safe to proceed idempotently); `INVALID_TRANSACTION` = bad `val_id` (F-33).
3. **Match:** returned `tran_id`, `amount`, `currency` must equal stored order values. Any mismatch ⇒ treat as failure (AC-049), never confirm.
4. **Record:** insert `VALID` payment (`valId`, `cardType`, provider amount). Partial-unique index on `tranId` for VALID rows makes a concurrent IPN/browser double-arrival harmless (§8).
5. **Stock:** atomic conditional decrement (INVENTORY §4).
   - Matched → conditional order transition `pending → confirmed` + `paymentStatus=paid`.
   - No match (sold out / batch closed meanwhile) → order → `cancelled` + `refund_pending`; VALID row **kept**; success-page variant message "sold out, refund pending" (AC-045).
6. **Redirect** browser: `302 {CLIENT_URL}/payment/success?tranId=…` (or fail variant on any non-VALID outcome).

**Risk note (official docs):** if validation returns `risk_level = 1` with VALID status, hold and verify the customer manually before fulfilment (F-34/excerpt SRC-27). **[Decision D-PAY-1]** v1: surface such orders to Admin transactions view with the payment recorded; fulfilment gating on risk_level is out of assignment scope — do not silently auto-confirm high-risk payments without recording this choice.

## 5. Fail Callback

Browser `POST …/payment/fail` and/or validation/IPN reporting FAILED:
- Insert FAILED payment row (if the same tranId has no terminal record yet — §8 dedupe by outcome processing order).
- Conditional transition `pending → failed` (unpaid). Stock untouched (never deducted).
- `302 → /payment/fail?tranId=…` — page states nothing was charged, links back to batch + orders.

Race: a late VALID IPN for the same tranId after a fail-browser-redirect must still be able to confirm (provider money truth beats browser path) — hence transitions key on `pending` state, not on which callback arrived first; once terminal (`failed` via *validated* failure), a contradictory VALID would surface in reconciliation (§9) for manual review rather than silent flips. **[Decision D-PAY-2]** validated outcomes are final; browser-only hints never override a validated outcome.

## 6. Cancel Callback

As §5 with CANCELLED vocabulary: insert CANCELLED row, order → `failed`/`unpaid`, `302 → /payment/cancel?tranId=…` ("nothing was charged" + back to batch). Provider statuses EXPIRED/UNATTEMPTED (IPN vocabulary, F-34) map to the same terminal handling with the FAILED row family — **[Decision D-PAY-3]** store them as `FAILED` (assignment payments enum has only VALID/FAILED/CANCELLED; status detail preserved in server logs, not a fourth enum value).

## 7. IPN (Instant Payment Notification) — [Recommendation-grade robustness]

Per official docs: SSLCommerz POSTs transaction status server-to-server to the configured `ipn_url` (and/or merchant-panel listener), independent of the browser returning. IPN is the safety net for closed browsers/sessions (F-34) — the assignment's mandatory flow is the browser callbacks; IPN is **[Recommendation]** adopted here because it costs one more route into the *same* handler (§4 steps 2–5) and closes the "paid but browser died" hole.

- Endpoint: `POST /api/v1/payment/ipn`, no JWT, no redirect — always `200` ack after processing (non-2xx invites provider retries; processing errors are logged + reconcilable §9).
- IPN payload must be validated the same way (extract `val_id` → Validation API → match) — an unauthenticated POST body is never trusted (verify_sign fields exist in payloads per docs excerpts; **[build-time]** verify signature scheme against current docs before relying on it — not asserted in this design).
- Sandbox note: IPN listener URL must be reachable by the provider (public HTTPS) — localhost IPN cannot work; local dev tests the browser-callback path only.

## 8. Duplicate Notifications & Idempotency

Exactly-once *effects* from at-least-once *notifications* (browser success + IPN + provider retries can all deliver):

| Layer | Guarantee |
|---|---|
| `orders.tranId` unique index | One order per transaction |
| `payments` partial-unique on `tranId WHERE status='VALID'` | At most one VALID row per transaction |
| Atomic stock guard | Decrement succeeds at most once per quantity (second attempt fails `$gte` after first consumed — or matches remaining stock wrongly only if a *different* legitimate order... no: decrement is keyed to processing a specific order, deduped by the row above + conditional transition below) |
| Conditional order transition (`status='pending'` → target) | Second processor finds zero match ⇒ no-op ack |
| VALIDATED status acceptance | Provider-side revalidation is safe to repeat (F-33) |

Processing order per notification: dedupe-check (existing terminal payment for tranId?) → validate → insert row → decrement → transition. Any crash mid-sequence is replayable: re-delivered notification re-enters, finds its own prior steps already applied via the guards, and converges (INVENTORY §7).

## 9. Payment Reconciliation

Assignment-scale reconciliation (no settlement-file machinery in scope):
1. **Invariant audits (Admin, on demand):** every `confirmed/paid` order has exactly one VALID payment with matching amount/tranId; every VALID payment's order is paid *or* refund_pending-with-sold-out-story; Σ VALID amounts = admin headline revenue (AC-057/058).
2. **Stuck-pending sweep (manual/ops):** `pending` orders older than N **[build-time threshold]** with no payment row → buyer abandoned (harmless, no stock held) or provider paid without notification → re-query provider by tranId (`validationserverAPI` needs `val_id` — without it, provider transaction-query tooling is a build-time investigation; do not invent its API here).
3. **Mismatch queue:** VALID payments whose order is terminal-failed (D-PAY-2) or amounts mismatch — surfaced via admin transactions filter; resolution is manual ops (contact buyer / refund out-of-band), platform state corrected by data fix, never by silent code paths.

## 10. Refund-Pending Scenarios (consolidated)

| Scenario | Payment row | Order | Stock | Buyer message |
|---|---|---|---|---|
| Batch cancelled after payment (harvest failure) | VALID (pre-existing) | cancelled / refund_pending | Frozen (batch terminal) | "Batch cancelled — refund pending" on tracking |
| Oversell loss (VALID, no stock at validation) | VALID (just inserted) | cancelled / refund_pending | Unchanged (guard failed) | "Sold out — refund pending" on success page |
| Risk-hold (D-PAY-1) | VALID | confirmed/paid **or** held-pending **[build decision]** | Decremented only on confirm path | Admin-reviewed; not auto-refunded |
| Amount mismatch on validation | none VALID (FAILED row) | failed / unpaid | Unchanged | Fail page ("nothing charged" only if provider confirms no charge — mismatch copy must be careful: use neutral "payment could not be verified") |

Actual payout execution is out of scope (BRD BR-038/A4): the platform's obligation ends at accurate records + buyer-visible state.

## 11. Security Checklist (payment-specific)

- Store credentials server-env only; sandbox ≠ live (host + credentials switch together via env).
- Form-encoded callback parsing; never render callback fields into pages without escaping (XSS via `cus_*` echoes).
- Logs: record tranId/valId/status/amount-match results; never log store password or full card data (provider returns masked `card_no` — do not persist it; assignment payments schema has no card-number field).
- Redirect targets are allowlisted constants (`CLIENT_URL` + fixed paths) — `tranId` is the only reflected param, URL-encoded.
