# Authorization — KrishiHaat

| Field | Value |
|---|---|
| Principle | Deny by default; validate on **every** request, server-side, at the service boundary (F-40). Client guards are UX only. |
| Inputs | SRS FR-053…059; BRD BR-021…034 (rules), PRD §6 matrix; Research F-21/F-22/F-40 |
| Status | Normative authorization contract; implemented by server middleware and service checks. |

## 1. Identity Model

- **Principal** = DB user loaded by token email: `{ _id, email, role, isVerified, farmName }`. JWT claims (`id,email,role`) are hints; **DB row is authoritative** for role/isVerified (AUTHENTICATION §4).
- **Roles:** `user` (Buyer) · `operator` · `admin`. Default `user`; self-registration can only produce `user`/`operator` (hook-sanitised, AUTHENTICATION §3.1).
- **Super admin (ADR-005):** env-derived via `SUPER_ADMIN_EMAIL` (server `.env` only) — the matching DB account has effective role `admin` plus exclusive role-change rights. The flag is recomputed from the DB-loaded email on every request (`verifyToken`), never a stored role or token claim; unset env ⇒ no super admin (fail-closed). The registration hook assigns `admin` at creation only for this email.

## 2. Middleware Chain (every protected route)

```
verifyToken (401) → verifyUser | verifyOperator | verifyAdmin (403; operator writes + isVerified)
                  → controller → validators (400) → service (ownership re-checks here too) → envelope
```

Public routes skip the chain entirely but **must still scope results** (open-only batches; active-only crops — AC-064/C-10 in traceability register). The Stripe webhook skips JWT and instead requires a valid signature over the raw request body (API-SPEC §8).

## 3. Permission Matrix (normative)

| Capability | user | operator | admin | Enforcement point |
|---|---|---|---|---|
| Browse public batches/crops/details and verified reviews | ✅ | ✅ | ✅ | Public GETs; reviews include no buyer email/full name |
| Place pre-order / pay | ✅ | ❌ | ❌ | `verifyUser` on `POST /orders`; UI gate mirrors with reason text |
| Submit review | ✅ own order only | ❌ | ❌ | `verifyToken` + `requireUser`; service rechecks `buyerEmail`, `delivered`, and `paid`; unique `orderId` index |
| AI chat | ✅ | ✅ (D-API-5) | ❌ by `verifyUser` if strictly buyer-only — **decision at build**; default: user+operator allowed, admin denied | `POST /ai/chat` guard per decision |
| Update own profile | ✅ self | ✅ self (+farmName) | ✅ self | Token-email scoping (`PATCH /users/me` ignores body email/role) |
| Create batch | ❌ | ✅ iff `isVerified` | ❌ | `verifyOperator`+`isVerified` (403) |
| Edit/delete own batch | ❌ | ✅ owner + state rules (open-only edit; delete needs no confirmed orders) | ❌ | Service ownership + state checks (409s) |
| Batch status transitions | ❌ | ✅ owner, legal edges only | ❌ | Service state machine (BR-026) |
| View batch buyer list | ❌ | ✅ owner of that batch | ✅ via admin tables | Owner check in service (403 cross-owner) |
| Crop CRUD / activate | ❌ | ❌ | ✅ | `verifyAdmin` |
| Verify/unverify operators | ❌ | ❌ | ✅ | `verifyAdmin` |
| Manage/view all users | ❌ | ❌ | ✅ | `verifyAdmin` |
| View all batches/transactions/stats | ❌ | ❌ (own stats only) | ✅ | Scoped aggregations |

Operator-stats and admin-stats endpoints are scoped aggregations — the `operatorEmail`/platform `$match` comes from the token/role, never from query params.

## 4. Resource Ownership Rules

| Resource | Owner key | Read rule | Write rule |
|---|---|---|---|
| Order | `buyerEmail` | Buyer: own only. Operator: orders on **own batches** (buyer-list view). Admin: all. | Created by buyer only; status mutated only by payment service / batch cascades |
| Payment | `buyerEmail` (+ operatorEmail snapshot) | Buyer: own. Admin: all. Operator: own-batch payment records | Created by Checkout initiation; finalized only by verified Stripe webhooks |
| Review | `buyerEmail`, `operatorEmail`, `batchId`, `orderId` | Public: verified reviews for a batch, minimized reviewer name only | Buyer only; own paid + delivered order; immutable and unique per order |
| Batch | `operatorEmail` | Public: `open` batches (list); details by id (D-API-4). Operator: own all. Admin: all read-only | Owner-operator only, state-gated |
| Crop | — (master data) | Public: active. Admin: all | Admin only; delete blocked when referenced (BR-029) |
| User profile | `_id` = token user | Self; Admin list view (no password data ever) | Self (editable fields only); Admin verify endpoint for `isVerified` |
| AI conversation | Session user (stateless per-request; no persisted thread in assignment scope) | Self only — no cross-user history endpoint exists | — |

**IDOR defences (F-40):** every `:id` route re-checks ownership in the service (404 vs 403 choice **[Decision D-AUTHZ-1]**: return **404 for scoping reads** (buyer order/payment of another user) to avoid existence leaks, **403 for authenticated-but-not-entitled writes** (e.g. other operator's batch edit) — pick in code review and keep consistent; tests AC-054/024 assert no data either way.

## 5. Operator Verification Lifecycle

```
register(operator) ─▶ isVerified=false ─▶ dashboard banner, batch writes 403
Admin PATCH /api/v1/admin/users/:id/verify {isVerified:true}
                     └─▶ banner cleared, batch create/edit/status allowed (still owner+state rules)
Admin unverify ──────▶ writes blocked again immediately (DB re-read per request — no token-claim caching of isVerified)
```

- Verification state lives only on the `users` row; the JWT `role` claim never carries `isVerified` (deliberately excluded from `definePayload` beyond id/email/role).
- **[Open edge, SRS OD-3]** Unverify effect on *existing* batches: default = blocks new writes, existing batches remain visible/fulfillable. Confirm at build; record in API-SPEC if changed.

## 6. Admin Privileges & Limits

Admin **can**: crop CRUD/activate, user list/filter, verify/unverify, read all batches/orders/payments, platform stats + chart.
Admin **cannot** (by design, assignment): place orders, create/edit batches, transition batch fulfilment, alter orders/payments directly, or grant itself via registration (BR-033; the first admin is the super admin — the AUTHENTICATION §3 hook assigns `admin` only when the registering email matches `SUPER_ADMIN_EMAIL`, ADR-005). Regular admins **cannot change account roles**: `PATCH /admin/users/:id/role` is super-admin-only (403), and the super admin account itself is untouchable.

## 7. Failure Behaviour

| Situation | HTTP | Client behaviour |
|---|---|---|
| No/invalid/expired JWT | 401 | Refetch token once → retry; else login with return-to |
| Valid JWT, wrong role / unverified / not owner | 403 (404 per D-AUTHZ-1 for scoped reads) | Toast/Forbidden page; never render target data |
| Guard passes, state rule fails | 400/409 per API-SPEC | Inline/toast error; no partial mutation (services validate before write; cascades atomic-enough per F-29 decision) |

*Companion: `AUTHENTICATION.md` (identity issuance), `API-SPEC.md` (per-endpoint guards).*
