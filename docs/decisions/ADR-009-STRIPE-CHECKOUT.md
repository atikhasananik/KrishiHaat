# ADR-009: Stripe Checkout as an Optional Payment Provider

## Status

**Superseded by ADR-010** — retained as the decision for parallel-provider support.

## Context

KrishiHaat's existing hosted payment flow is SSLCommerz, which remains the default for the current client and its BDT orders (ADR-004). The owner requested Stripe Checkout as a backend-only alternative, with no frontend changes.

Stripe's published presentment currency list includes BDT. Stripe's merchant availability list does not include Bangladesh, however, so Stripe credentials must belong to a business in a Stripe-supported country. The application's account-level eligibility cannot be verified until credentials are configured.

## Decision

1. Keep SSLCommerz as the default. `POST /orders` may select `paymentProvider: "stripe"`; omitted provider remains `sslcommerz` for compatibility.
2. Bind exactly one provider to an order at creation. Stripe endpoints reject SSLCommerz orders, and SSLCommerz callbacks ignore Stripe orders. No provider switch or second live checkout is allowed for one order.
3. Use Stripe-hosted Checkout in BDT. Convert the server-computed BDT total to integer paisa (minor units); never accept amount or buyer identity from the request.
4. Persist the Stripe checkout attempt in the existing `payments` collection, keyed uniquely to its Stripe order. Its status transitions from `PENDING` to `VALID`, `FAILED`, or `CANCELLED`; an expired session fails the pending order, which must be replaced with a new order.
5. Only a signed Stripe webhook can confirm a Stripe order. The raw request bytes are verified using `STRIPE_WEBHOOK_SECRET`. Event IDs are stored on the payment record; payment, order, and guarded stock changes are committed in a MongoDB transaction.
6. User ownership remains scoped by the authenticated token email (`buyerEmail`), following DATABASE.md. No buyer ID field or collection is added.

## Consequences

- The existing frontend remains on SSLCommerz because it omits `paymentProvider`; Stripe is available to backend callers selecting the provider.
- BDT is supported as a Stripe presentment currency, but merchants must use an account registered in a Stripe-supported country and confirm their account can charge BDT. A Stripe API rejection is returned as a safe gateway error.
- The `payments` record is immutable after finalization. A Stripe `PENDING` attempt is updated once by a verified terminal event; `payment_intent.payment_failed` is recorded without failing an open Checkout Session that can still be retried.
- `checkout.session.completed` is not sufficient when `payment_status` is unpaid; an asynchronous payment succeeds only on `checkout.session.async_payment_succeeded`.
- No Stripe secret or webhook secret is sent to or logged by the client.

## References

- [Stripe supported currencies](https://docs.stripe.com/currencies)
- [Stripe global availability](https://stripe.com/global)
- ADR-004, PAYMENT-FLOW.md, API-SPEC.md, DATABASE.md
