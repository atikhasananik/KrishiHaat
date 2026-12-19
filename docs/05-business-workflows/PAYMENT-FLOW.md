# Stripe Checkout Payment Flow — KrishiHaat

| Field | Value |
|---|---|
| Version | 2.0 — 19 Dec 2026 · Stripe-only flow (ADR-010) |
| Provider | Stripe-hosted Checkout; signed webhooks are the sole payment confirmation source |
| Companions | `ORDER-LIFECYCLE.md`, `INVENTORY-MANAGEMENT.md` (atomic decrement §4) |

**Non-negotiable rules:** never trust a browser redirect as proof of payment; never trust client-supplied amounts or identity; confirm only a paid Checkout Session whose signature, order, amount, and currency all match.

## 1. Flow Overview

```mermaid
sequenceDiagram
    participant B as Buyer browser
    participant API as Express (order/payment)
    participant ST as Stripe Checkout
    participant DB as MongoDB
    B->>API: POST /api/v1/orders (JWT, order fields)
    API->>API: validate buyer/batch/qty; compute total in BDT
    API->>DB: INSERT pending/unpaid order + tranId
    API->>ST: create hosted session (integer paisa, server metadata)
    ST-->>API: session id + hosted URL
    API-->>B: order + gatewayUrl + sessionId
    B->>ST: redirect to hosted Checkout
    ST-->>B: redirect to payment result page (informational only)
    ST->>API: signed webhook with original JSON bytes
    API->>API: verify signature, metadata, paid status, amount, currency
    alt valid paid session; order still pending
        API->>DB: transaction: payment VALID + conditional stock decrement + order paid
    else valid payment; stock unavailable
        API->>DB: transaction: payment VALID + order refund_pending
    else failure or expiration
        API->>DB: transaction: payment FAILED/CANCELLED + order failed
    end
```

## 2. Checkout Creation

1. Authenticated buyer submits batch, whole-kg quantity, phone, and delivery details to `POST /api/v1/orders`.
2. The API validates the batch and buyer, computes `quantityKg × pricePerKg + deliveryCharge`, persists a pending/unpaid order, and converts its BDT total to integer paisa.
3. The Stripe service creates a hosted Checkout Session with BDT currency, amount, buyer email, internal order/payment metadata, and fixed client result URLs. It creates one pending payment record per order.
4. The API returns `gatewayUrl` and `sessionId`; the client redirects the buyer to Stripe. `POST /api/v1/orders/:id/pay` reuses an open session for that buyer's pending order.

An expired session makes the unpaid order terminal; the buyer must create a new order. A Checkout Session creation failure leaves the order pending/unpaid for retry.

## 3. Webhook Verification and State Transitions

`POST /api/v1/payments/webhook` receives raw JSON before normal JSON parsing. The service verifies `Stripe-Signature` with `STRIPE_WEBHOOK_SECRET`; invalid signatures are rejected. Only these event types have state effects:

| Stripe event | Effect |
|---|---|
| `checkout.session.completed` | Confirm only if `payment_status=paid`; unpaid completions are recorded but do not confirm |
| `checkout.session.async_payment_succeeded` | Same validation and settlement as a paid completion |
| `checkout.session.async_payment_failed` | Pending payment becomes FAILED; pending order becomes failed; stock unchanged |
| `checkout.session.expired` | Pending payment becomes CANCELLED; pending order becomes failed; stock unchanged |
| `payment_intent.payment_failed` | Record the event/intent; do not fail an open Checkout Session that can still be retried |

Before settlement, require matching internal payment ID, order ID, Checkout Session ID, authenticated buyer snapshot, amount in minor units, and BDT currency. A mismatch is flagged for review; it never confirms the order or changes stock. A browser redirect by itself never updates payment/order state.

## 4. Atomic Settlement and Idempotency

Within one MongoDB transaction:

1. Ignore an already-recorded Stripe event ID.
2. Change a matching pending payment to VALID.
3. Conditionally decrement batch stock (`status='open' ∧ availableKg ≥ quantityKg`).
4. If the decrement succeeds, transition the pending order to `confirmed`/`paid`. If stock is gone, retain the VALID payment and transition the order to `cancelled`/`refund_pending`.

Failure/expiration events transition only a pending/unpaid order and payment. Duplicate deliveries cannot create another payment, confirm an order twice, or decrement stock twice. Transaction retries preserve the same invariants.

## 5. Currency and Merchant Configuration

KrishiHaat totals are stored in BDT and sent to Stripe in integer paisa. Stripe lists BDT as a supported presentment currency, but Bangladesh is not listed as a supported merchant-account country. Configure credentials for a business in a Stripe-supported country and verify that account can charge BDT before enabling live payments.

Required server-only variables: `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`. Test-mode webhook forwarding and setup are documented in the server README. No Stripe secret is sent to or logged by the client.

## 6. Refund-Pending and Reconciliation

| Scenario | Payment | Order | Stock |
|---|---|---|---|
| Valid payment, stock remains | VALID | confirmed/paid | decremented once |
| Valid payment, stock was consumed by another order | VALID | cancelled/refund_pending | unchanged by this order |
| Verified async failure or Checkout expiration | FAILED/CANCELLED | failed/unpaid | unchanged |
| Invalid signature or amount/currency/order mismatch | no settlement; review flag where applicable | not confirmed | unchanged |

Refund payout execution remains out of scope. Admin reconciliation must account for each VALID payment against a paid or refund-pending order.

## 7. Security Checklist

- Keep Stripe secret and webhook signing keys in server environment only.
- Verify webhook signatures against the original raw request body.
- Never trust client amounts, order IDs as ownership evidence, or return redirects as payment confirmation.
- Scope order/payment access by authenticated buyer email.
- Persist event IDs and settle payment/order/stock transactionally.
- Never expose raw Stripe exceptions, internal stack traces, or secrets in responses/logs.
