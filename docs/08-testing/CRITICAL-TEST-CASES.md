# Critical Test Cases — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.1 — 19 Dec 2026 · **Cases designed; Stripe unit checks exist, end-to-end cases not executed** |
| Source criteria | `ACCEPTANCE-CRITERIA.md` (same TC numbers); strategy in `TEST-PLAN.md` |
| Coverage | The 8 release-blocking cases (money, stock, authz, session). All other TCs are specified at register level in TEST-PLAN §6 |

---

## TC-010 — Session persistence & reload safety (P0)

- **Feature:** Route guards survive reload; logged-in users never bounce to Login (SRS FR-057, NFR-019)
- **Preconditions:** App built (TC-072 pass); buyer B-1 account exists; browser clean.
- **Steps:**
  1. Log in as B-1. Hard-reload `/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/payments` in turn, waiting for full network idle after each reload.
  2. Visit `/dashboard/operator` (wrong role) and `/login` while logged in.
  3. Log out; hard-reload `/dashboard/user/orders`; complete login; resume.
- **Expected result:** All B-1 reloads stay on the target page with data (skeleton → content, never a `/login` flash-redirect). Wrong-role visit lands on buyer dashboard or Forbidden panel — never operator data. `/login` while authenticated redirects to buyer dashboard. After logout+reload, guard redirects to `/login`; after login, return-to lands back on `/dashboard/user/orders`.
- **Priority:** P0

## TC-011 — JWT requirement & invalid-token rejection (P0)

- **Feature:** Bearer JWT on protected APIs; 401 semantics (SRS FR-051/053, Challenge 2)
- **Preconditions:** Valid JWT for B-1 (via login flow); a tampered token (flip signature chars); an expired token (issued, clock-advanced or crafted fixture); protected endpoints: `POST /api/v1/orders`, `GET /api/v1/orders/my`, `GET /api/v1/operator/stats`.
- **Steps:**
  1. Call each endpoint with **no** Authorization header.
  2. Call each with the tampered token.
  3. Call each with the expired token.
  4. Call each with the valid token (own-role endpoint only).
- **Expected result:** Steps 1–3 → **401** with envelope error and **zero data** in body. Step 4 → success envelope. Client-side twin check (Playwright): expired-token API call triggers one token refetch + retry, then succeeds without losing page state.
- **Priority:** P0

## TC-012 — Role escalation matrix (P0)

- **Feature:** Role middlewares deny cross-role access (SRS FR-054; AUTHORIZATION §3)
- **Preconditions:** Valid tokens for B-1 (user), O-1 (verified operator), A-1 (admin); seeded data owned by each role.
- **Steps:** For each token, call one representative endpoint of *every other* class: buyer token → `POST /api/v1/batches`, `GET /api/v1/admin/users`; operator token → `POST /api/v1/crops`, `GET /api/v1/admin/stats`, `POST /api/v1/orders`; admin token → `POST /api/v1/orders`, `POST /api/v1/batches`.
- **Expected result:** Every cross-role call → **403**, no mutation persisted (verify via subsequent reads: crop/batch/order counts unchanged). Own-class calls succeed (200/201). No 401s anywhere in this matrix (tokens are valid).
- **Priority:** P0

## TC-045 — Concurrent purchase / overselling prevention (P0) ★

- **Feature:** Atomic conditional decrement under race (SRS FR-034/035, BR-012, Challenge 4)
- **Preconditions:** Integration env with test DB; batch Bt `open`, `availableKg = 10`, `minOrderKg = 5`; buyers B-1, B-2; signed mocked Stripe success events for both; parallel client harness able to fire both confirmations simultaneously.
- **Steps:**
  1. B-1 creates order qty 10 (pending), B-2 creates order qty 10 (pending).
  2. Deliver both matching signed paid webhook events concurrently.
  3. Repeat the whole scenario 20× with fresh batches/orders.
- **Expected result (every run):** Exactly one order `confirmed`/`paid`; the other `cancelled`/`refund_pending` with its VALID payment row retained and sold-out message queued. Final `availableKg = 0`, **never negative** in any run. Invariant audit: `totalKg − availableKg = Σ quantityKg of paid orders`.
- **Priority:** P0

## TC-048 — Successful payment confirmation + duplicate notifications (P0) ★

- **Feature:** Signed paid-session settlement and webhook replay (SRS FR-074…077; PAYMENT-FLOW §4/§8)
- **Preconditions:** Mocked Stripe events (integration) or Stripe test mode (staging); order pending, batch available ≥ qty.
- **Steps:**
  1. Create a Checkout Session.
  2. Deliver a matching signed paid-session event; assert states.
  3. Deliver the **same** event again, then a distinct success event for that session.
  4. Re-query batch, order, payments.
- **Expected result:** After step 2: order `confirmed`/`paid`, exactly one VALID payment, `availableKg` reduced by exactly `quantityKg`. Steps 3: both replays are no-ops, counts unchanged — one VALID row, one decrement, one confirmation.
- **Priority:** P0

## TC-049 — Invalid validation must not confirm (P0)

- **Feature:** Signed webhook mismatch rejection (SRS FR-076/080)
- **Preconditions:** Pending order with known session/order/amount/currency; webhook fixture controllable per-test.
- **Steps:**
  1. Deliver a correctly signed event with amount different from the order total.
  2. Reset; deliver one with mismatched order metadata.
  3. Reset; deliver one with a mismatched currency.
- **Expected result:** In all three: order is not confirmed, zero stock change, and no VALID payment row. Amount/currency mismatches are flagged for review; metadata mismatch is ignored. Buyer-facing status remains based on the saved order.
- **Priority:** P0

## TC-050 — Failed payment leaves inventory untouched (P0)

- **Feature:** Fail path correctness (SRS FR-078; INVENTORY §3)
- **Preconditions:** Pending order; batch `availableKg = 100`; signed async-failure event fixture.
- **Steps:** 1. Deliver `checkout.session.async_payment_failed`. 2. Assert order/payment/batch. 3. Buyer immediately places a fresh order for the same qty and completes a verified payment.
- **Expected result:** After step 1: order `failed`/`unpaid`, FAILED payment row exists, `availableKg` still 100. Step 3 succeeds normally (stock was never reserved/lost).
- **Priority:** P0

## TC-051 — Checkout return does not mutate payment state (P0)

- **Feature:** Cancel URL is informational (SRS FR-078/079)
- **Preconditions:** Authenticated buyer owns a pending/unpaid order with an open Stripe Checkout Session.
- **Steps:** 1. Return to `/payment/cancel` without completing Checkout. 2. Assert order/payment/stock state. 3. Deliver `checkout.session.expired` and assert terminal state.
- **Expected result:** Browser return alone leaves payment/order/stock unchanged and page says order remains pending. After signed expiry, payment becomes CANCELLED, order becomes failed, and stock remains unchanged.
- **Priority:** P0

## TC-083 — Stripe Checkout webhook settlement (P0)

- **Feature:** Sole-provider signed and idempotent settlement (ADR-010, AC-075)
- **Preconditions:** Test database supports transactions; Stripe test credentials belong to a supported merchant country and can present BDT; buyer B-1 owns a pending unpaid order; stock is sufficient.
- **Steps:**
  1. Create an order without supplying an amount or buyer ID; attempt checkout as another buyer.
  2. Create Checkout as B-1; repeat the request and verify the same open session is returned.
  3. Deliver a validly signed `checkout.session.completed` event with the matching session, amount, currency, and paid status. Replay the same event, then deliver a distinct duplicate-success event for that session.
  4. In a separate fresh order, deliver an invalid signature; then deliver signed `payment_intent.payment_failed`, `async_payment_failed`, and `expired` events in separate cases. Also test a signed paid event with mismatched amount/currency.
- **Expected result:** Unowned/provider-mismatched orders are rejected; request-supplied identity/amount cannot affect the saved total; one Stripe attempt/session exists per order; invalid signature is rejected; only matching signed paid events set payment `VALID` and order `confirmed/paid` while stock decreases once. Replays do not change state or stock. Failure/expiry fails an unpaid order without stock changes; amount/currency mismatch is flagged for review and never confirms.
- **Priority:** P0

## TC-086 — Review ownership and duplicate race (P0)

- **Feature:** One immutable verified review per paid, delivered order (ADR-015; AC-076/077/079).
- **Preconditions:** Test database has the unique `reviews.orderId` index; buyer B-1 owns a delivered, paid order; buyer B-2 owns a separate delivered, paid order; a pending order also exists.
- **Steps:**
  1. Submit a valid review for B-1's eligible order as B-1.
  2. Submit a second review for the same order as B-1.
  3. Submit two concurrent valid reviews for a fresh eligible order owned by B-1.
  4. Submit a review for B-2's order as B-1.
  5. Submit a review for the pending order as its owner.
- **Expected result:** The first valid review succeeds. Subsequent duplicate requests, including the concurrent race, create at most one review and return the standard conflict response. B-1 cannot review B-2's order; the pending order is rejected. No request-supplied buyer, batch, farm, or status can change eligibility.
- **Priority:** P0

---

**Traceability:** TC-010↔AC-010/FR-057 · TC-011↔AC-011/FR-053 · TC-012↔AC-012/FR-054 · TC-045↔AC-045/FR-034/035 · TC-048↔AC-048/FR-076/077 · TC-049↔AC-049/FR-076 · TC-050↔AC-050/FR-078 · TC-051↔AC-051/FR-078 · TC-083↔AC-075/ADR-010 · TC-086↔AC-076/077/079/ADR-015. Execution results will be recorded in the test-plan phase; these cases have not been run end-to-end.
