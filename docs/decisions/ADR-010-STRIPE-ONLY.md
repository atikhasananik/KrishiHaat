# ADR-010: Stripe Checkout as the Sole Payment Provider

## Status

**Accepted** — owner selected Stripe instead of SSLCommerz on 19 Dec 2026.

## Context

The original assignment baseline and ADR-004 specified SSLCommerz. ADR-009 added Stripe alongside it, but the owner has now confirmed the application uses Stripe, not SSLCommerz. Keeping both providers would leave unnecessary routes, credentials, callbacks, and branching in the payment path.

## Decision

1. Stripe Checkout is the only supported provider. Every new order creates a hosted Stripe Checkout Session; `POST /orders/:id/pay` reuses an open session or retries an eligible unpaid order.
2. Remove SSLCommerz integration code, credentials, callback/IPN routes, and active-product references. Do not edit the real `.env`; `.env.example` contains Stripe placeholders only.
3. Keep the existing BDT business currency and server-computed order total. Convert the total to integer paisa for Stripe. Merchant credentials must belong to a Stripe-supported country and the account must be able to charge BDT.
4. Only signed Stripe webhooks can confirm payment. Continue verifying raw request bytes, session metadata, amount/currency, event IDs, ownership, and order state before the MongoDB transaction updates payment/order/stock.
5. Preserve ADR-004 and ADR-009 as superseded historical decisions; update active requirements, API, workflow, and user-facing copy to Stripe-only.

## Consequences

- The existing client already redirects to the server-returned `gatewayUrl`, so no payment flow redesign is required. Its payment copy now names Stripe Checkout.
- Existing pending orders can be paid through Stripe using the existing owner-scoped retry endpoint; historical order documents may retain an old provider field, but it is ignored and omitted from responses.
- Historical payment rows remain available for reporting; no SSLCommerz callbacks or new SSLCommerz payments are processed.
- Stripe merchant-country/account eligibility and a live/test Checkout flow remain unverified until the owner configures supported-country test credentials.

## References

- ADR-004 (superseded), ADR-009 (superseded), API-SPEC.md, DATABASE.md, PAYMENT-FLOW.md
- [Stripe supported currencies](https://docs.stripe.com/currencies)
- [Stripe global availability](https://stripe.com/global)
