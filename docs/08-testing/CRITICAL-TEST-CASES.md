# Critical Test Cases — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 · **Cases designed, not yet implemented or executed** |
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
- **Preconditions:** Integration env with test DB; batch Bt `open`, `availableKg = 10`, `minOrderKg = 5`; buyers B-1, B-2; mocked SSLCommerz validation returning VALID for both; parallel client harness able to fire both confirmations simultaneously.
- **Steps:**
  1. B-1 creates order qty 10 (pending), B-2 creates order qty 10 (pending).
  2. Fire both payment confirmations (browser-callback handler) concurrently.
  3. Repeat the whole scenario 20× with fresh batches/orders.
- **Expected result (every run):** Exactly one order `confirmed`/`paid`; the other `cancelled`/`refund_pending` with its VALID payment row retained and sold-out message queued. Final `availableKg = 0`, **never negative** in any run. Invariant audit: `totalKg − availableKg = Σ quantityKg of paid orders`.
- **Priority:** P0

## TC-048 — Successful payment confirmation + duplicate notifications (P0) ★

- **Feature:** VALID path end-to-end incl. callback+IPN duplication (SRS FR-074…077; PAYMENT-FLOW §4/§8)
- **Preconditions:** Mocked provider (integration) or sandbox (staging variant); order pending, batch available ≥ qty.
- **Steps:**
  1. Init payment; simulate gateway success.
  2. Deliver browser success callback; assert states.
  3. Deliver the **same** success again (replay), then deliver IPN for the same tranId.
  4. Re-query batch, order, payments.
- **Expected result:** After step 2: order `confirmed`/`paid`, exactly one VALID payment (`valId` stored), `availableKg` reduced by exactly `quantityKg`. Steps 3: both replays are no-ops (2xx ack / redirect), counts unchanged — one VALID row, one decrement, one confirmation.
- **Priority:** P0

## TC-049 — Invalid validation must not confirm (P0)

- **Feature:** Amount/tranId mismatch & invalid val_id rejection (SRS FR-076/080)
- **Preconditions:** Pending order with known tranId/total; mocked validation endpoint controllable per-test.
- **Steps:**
  1. Callback arrives; mocked validation returns amount ≠ order total (all else VALID).
  2. Reset; mocked validation returns different tranId.
  3. Reset; mocked validation returns `INVALID_TRANSACTION`.
- **Expected result:** In all three: order **not** confirmed (→ `failed` path per PAYMENT-FLOW §5), zero stock change, no VALID payment row. Buyer lands on fail page.
- **Priority:** P0

## TC-050 — Failed payment leaves inventory untouched (P0)

- **Feature:** Fail path correctness (SRS FR-078; INVENTORY §3)
- **Preconditions:** Pending order; batch `availableKg = 100`; mocked provider fail outcome.
- **Steps:** 1. Simulate gateway failure → fail callback. 2. Assert order/payment/batch. 3. Buyer immediately places a fresh valid order for the same qty (new tranId) and completes VALID payment.
- **Expected result:** After step 1: order `failed`/`unpaid`, FAILED payment row exists, `availableKg` still 100. Step 3 succeeds normally (stock was never reserved/lost).
- **Priority:** P0

## TC-051 — Cancelled payment leaves inventory untouched (P0)

- **Feature:** Cancel path correctness (SRS FR-078)
- **Preconditions:** As TC-050.
- **Steps:** 1. Simulate user cancelling at gateway → cancel callback. 2. Assert states. 3. Verify buyer cancel page copy ("nothing was charged") and back-to-batch link.
- **Expected result:** Order `failed`/`unpaid`, CANCELLED payment row, stock unchanged, cancel page correct.
- **Priority:** P0

---

**Traceability:** TC-010↔AC-010/FR-057 · TC-011↔AC-011/FR-053 · TC-012↔AC-012/FR-054 · TC-045↔AC-045/FR-034/035 · TC-048↔AC-048/FR-076/077 · TC-049↔AC-049/FR-076 · TC-050↔AC-050/FR-078 · TC-051↔AC-051/FR-078. Execution results will be recorded in the test-plan phase; none of the above has been run.
