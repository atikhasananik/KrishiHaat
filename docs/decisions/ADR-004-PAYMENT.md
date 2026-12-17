# ADR-004: SSLCommerz Hosted Checkout with Validation-First Confirmation

## Status

**Accepted** (assignment-mandated provider; IPN adoption noted as recommendation-level within)

| Field | Value |
|---|---|
| Status | **Accepted** (assignment-mandated provider; IPN adoption noted as recommendation-level within) |
| Date | 17 Dec 2026 · Provider evidence: TECHNICAL-RESEARCH F-32…F-35 (official v4 docs; re-verify sandbox specifics at build) |

## Context

Buyers must prepay orders in full via SSLCommerz sandbox (assignment). Payment outcomes drive order confirmation and the atomic `availableKg` decrement — the two highest-integrity paths in the system (PAYMENT-FLOW.md, INVENTORY-MANAGEMENT.md).

## Problem

How to let a hosted gateway take money while guaranteeing (a) only provider-validated payments confirm orders, (b) duplicate/racing notifications (browser callback, IPN, retries) apply effects exactly once, and (c) stock can never be oversold when two buyers race for the last kilograms?

## Decision

1. **Hosted checkout:** server creates the order + `tranId`, calls SSLCommerz init (server-computed BDT total, prod callback URLs), returns `GatewayPageURL`; browser pays on the gateway page. No card data touches KrishiHaat.
2. **Validation-first confirmation:** browser success/fail/cancel POSTs and IPN are *hints only*. Confirmation requires the Validation API (`val_id`) returning VALID/VALIDATED **with amount + tranId matching our stored order** — only then: insert VALID payment → atomic conditional stock decrement → conditional order transition. Amount/tranId mismatch or invalid validation ⇒ never confirm (proven by AC-049).
3. **Idempotency stack:** unique `orders.tranId` + partial-unique VALID-payment index per tranId + status-conditioned transitions + atomic decrement (INVENTORY §5, INDEXES §7.1). Duplicate notifications are no-ops.
4. **IPN adopted** as a second, server-to-server entry into the *same* validated handler (`POST /api/v1/payment/ipn`, no redirect, ack 200) — beyond the assignment's browser-only minimum, per provider guidance that IPN exists to survive browser/session loss (F-34). Oversell loss (VALID but no stock) ⇒ order `cancelled`/`refund_pending`, payment retained.

## Alternatives Considered

| Alternative | Why rejected |
|---|---|
| Trust browser success redirect | Explicitly forbidden by assignment; trivially spoofable (AC-049 exists to prove we don't). |
| Client-side SDK / direct card collection | Provider model is hosted checkout; card handling would import PCI scope KrishiHaat must not have. |
| Browser callbacks only (no IPN) | Assignment-sufficient but fragile: paid-and-browser-closed orders strand in `pending`. IPN costs one route into the shared handler — adopted as [Recommendation]-grade robustness, still sandbox-verifiable. |
| Multi-document transactions for confirm+cascade | **Deferred/optional** (D-DB-6): guard-based sequencing is correct without transactions and works on any topology; transactions only harden atomicity optics (F-29) once replica-set topology is confirmed. |
| Refund APIs for refund-pending | Out of assignment scope (state only, BRD BR-038/A4); payout is out-of-band ops. Recorded payment rows are the audit trail. |

## Reasons for the Decision

- Mirrors the provider's documented contract: validate transaction status/amount before updating the database; VALIDATED explicitly exists for re-validation safety (F-33).
- Exactly-once effects from at-least-once notifications is the only safe posture when browser + IPN + retries race (AC-048).
- Atomic decrement (F-26) makes Challenge 4 structurally hold regardless of notification orderings.

## Advantages

- Money truth lives at the provider; our DB converges to it idempotently; crash anywhere mid-sequence is replay-safe.
- Oversell impossible without trusting client or timing luck.
- Reconciliation is a simple invariant audit (VALID rows ↔ paid/refund-pending orders, Σ VALID = revenue).

## Disadvantages

- More moving parts than the naive flow: Validation-API call per notification, IPN reachability requirement (public HTTPS — localhost dev can't receive IPN), VALIDATED-vs-VALID vocabulary handling.
- `pending` orders with abandoned checkouts linger (no expiry job in v1, D-ORD-3) — harmless (no stock held) but visible in admin views.
- Provider amount floor (10 BDT, F-32) constrains tiny orders; sandbox specifics may drift — build-time re-verification required (Register failures note).

## Consequences

- PAYMENT-FLOW.md is normative; any change to confirmation order (validate→record→decrement→transition) requires superseding this ADR + re-running the critical cases TC-045/048/049 (TEST-PLAN §6).
- Mocked-provider integration tests are the CI gate; one real-sandbox smoke on staging/prod is required before submission (AC-071).
- Refund-pending is terminal platform state; changing payout automation later supersedes the A4 assumption in BRD.
