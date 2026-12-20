# Personas — KrishiHaat

> **Sources:** `docs/01-discovery/ASSIGNMENT-ANALYSIS.md` (roles §4, business rules §7) and the Assignment-10 brief.
> **Labelling:** Role duties, permissions and constraints are **[Assignment]** facts. Persona *names and life details are illustrative archetypes* **[Assumption A8]** — the brief defines roles, not researched individuals. Do not quote archetype details as user research.

---

## Persona 1 — Buyer (User role)

*Illustrative archetype: a city resident who buys seasonal produce in kg for household use/consumption, delivered to a city address.*

| Aspect | Content |
|---|---|
| **Goals** | Get fresh, traceable produce straight from the farm at a fair price; know exactly what they pay (per-kg + delivery) before committing; track a pre-order from payment to delivery. **[Assignment: "buyer gets fresh produce at a fair price straight from the source."]** |
| **Responsibilities** | Register/login with email/password or Google; place pre-orders only from `open`, unexpired batches with valid kg (≥ `minOrderKg`, ≤ `availableKg`); pay the full server-calculated total via Stripe Checkout; provide accurate phone + delivery district/address; keep profile contact details current. |
| **Expectations** | Visible farm/district/harvest-date/price/min-order/available-kg before ordering; live price summary while typing quantity; secure payment with clear success/fail/cancel outcomes; own orders + payment history in the dashboard; honest sold-out/closed states (button disabled *with reason*); AI help grounded in real open batches. |
| **Permissions** | Role `user` (default, including Google sign-in). Browse public pages/batches without login. Order **only** when logged in as `user`. See **only own** orders/payments (scoped by token identity). Update own profile (name/photo/phone/district/address). Use the AI feature. |
| **Pain points (from the problem statement)** | Paying middleman-inflated prices; produce they cannot trace to source/farm; uncertainty about freshness because produce is picked *before* demand is known in the old chain. **[Assignment]** Platform-side risks the design must remove: ambiguous totals, silent payment failure, oversold batches, and no visibility after payment (status badges + tracking address this). |
| **Main activities** | Register → login → browse `/batches` (search/filter/sort/paginate — Challenge 1+3) → open batch details → pre-order (kg + delivery details, live total) → Stripe Checkout → track order through `confirmed → dispatched → delivered` (or `failed`/`cancelled`+refund-pending messaging) → review payment history → optionally ask the AI assistant. |

**Key constraints:** cannot order as Operator/Admin (UI explains "Only buyers can place orders."); fractional/below-min/above-stock quantities rejected client **and** server-side; payment success depends on a signature-verified server webhook, not the browser's redirect.

---

## Persona 2 — Operator (Farmer group)

*Illustrative archetype: a farmer cooperative / agro-entrepreneur (e.g. a mango growers' group in Rajshahi) with an upcoming harvest to sell before picking.*

| Aspect | Content |
|---|---|
| **Goals** | Know demand (kg pre-sold) and **get paid before harvest**; sell at a transparent, self-set price/kg + delivery charge; fulfil dispatch/delivery without middlemen taking margin. **[Assignment]** |
| **Responsibilities** | Register **as Operator** with farm/group name; wait for Admin verification before selling; create accurate batches (active crop, district, *future* harvest date, kg, price, min order, delivery charge); keep batch data honest; move batch `open → dispatched → delivered`; cancel the batch if the harvest fails (flood/storm) knowing paid orders become Refund Pending; maintain profile (+farm name). |
| **Expectations** | Clear unverified state (dashboard banner: *"Your account is waiting for admin verification. You can create batches after you are verified."*) and an unblocked Add-Batch once verified; per-batch buyer list (name, phone, delivery district/address, kg, amount, statuses) for fulfilment; overview stats (batches, kg sold, revenue) from aggregation; guardrails that prevent accidental illegal edits (edit only while `open`; `totalKg` floor = kg sold; delete only with no confirmed orders). |
| **Permissions** | Role `operator`. Before verification: login + dashboard visible, **Add-Batch blocked**. After `isVerified=true`: create/edit/delete **own** batches; transition **own** batches per state machine; view orders of **own** batches only; operator stats endpoint. Cannot order as a buyer; cannot touch crops/users/other operators' batches. |
| **Pain points (from the problem statement)** | Low farm-gate prices via 3–4 middlemen; selling blind — no demand signal before harvest, payment only after sale. **[Assignment]** Platform-side risks to remove: price/demand uncertainty (pre-orders fix both), and fulfilment chaos (per-batch buyer list + status cascade fix this). Reputational risk if a harvest fails — handled by explicit cancel → refund-pending flow, not silent disappearance. |
| **Main activities** | Register as Operator → see verification banner → (Admin verifies) → create batch from an active crop → monitor `availableKg`/sold kg → optionally use AI help (e.g. description/price ideas if that feature is chosen) → view batch's buyer list → harvest → **Mark Dispatched** → **Mark Delivered**; or **Cancel Batch** (with warning modal) on failure. Edit while `open`; delete only when no confirmed orders. |

**Key constraints:** batch creation requires `isVerified=true` **and** an `isActive` crop (server-checked, Challenge-2 operator middleware); `delivered`/`cancelled` are final; cancelling an `open` batch with paid orders creates refund obligations (`cancelled` + `refund_pending`).

---

## Persona 3 — Admin (Platform administrator)

*Illustrative archetype: the platform owner/manager who onboards supply, polices trust, and watches money movement. (Provisioned by seeding — self-registration of `admin` is impossible **[Assumption A6]**.)*

| Aspect | Content |
|---|---|
| **Goals** | A trustworthy marketplace: only legitimate, verified farmer groups sell; a clean crop catalogue; full visibility of batches and transactions; platform health at a glance (users, operators awaiting verification, batches, revenue). **[Assignment]** |
| **Responsibilities** | Create/maintain the **Crop** master list (CRUD, activate/deactivate; delete only when unused); **verify/unverify Operators**; manage users (filter by role, inspect verification status); monitor all batches and all transactions (incl. total valid revenue); review analytics (aggregation stats + chart). |
| **Expectations** | Pending-operator count surfaced on the overview so verification queue is never invisible; safe constraints (in-use crop cannot be deleted — deactivate instead — with a clear error); status/role filters on user/batch/transaction tables; revenue figures that reconcile with VALID payment records. |
| **Permissions** | Role `admin` (never self-registered; any registration attempt with a role other than `user`/`operator` is saved as `user`). Full crop CRUD; user management + operator verification; read access to **all** batches, orders and payments; admin stats endpoints. Does **not** fulfil batches (Operator's job) and does not place buyer pre-orders. |
| **Pain points (from the problem statement)** | Without gatekeeping, unverified sellers and a messy catalogue would recreate the middleman trust problem inside the platform: buyers cannot trace produce, farmers' fair-price promise collapses. **[Assignment-derived]** Overselling or unreconciled payments would destroy the pre-payment trust model — hence server-side totals, signed Stripe webhook verification, atomic stock decrement, and transaction monitoring are Admin-visible safeguards. |
| **Main activities** | Login → overview (users / operators + pending / batches / revenue + chart) → maintain Crops → review pending Operators in Users → verify/unverify → scan All Batches (status filter) → audit Transactions (status filter, tranId, buyer/operator/crop, method) → maintain own profile. |

**Key constraints:** Admin powers are exercised through protected endpoints only (`verifyToken + verifyAdmin`, 403 otherwise); destructive crop deletion is blocked when batches reference the crop (error toast, deactivate instead); verification changes take effect immediately for the Operator's selling ability.

---

## Cross-Persona Permission Summary

| Capability | Buyer (`user`) | Operator (`operator`) | Admin (`admin`) |
|---|---|---|---|
| Register self-service | ✅ (default) | ✅ (chooses Operator + farm name) | ❌ (seeded; attempts sanitised to `user`) |
| Browse public batches / details | ✅ | ✅ | ✅ |
| Place pre-order & pay | ✅ (logged-in only) | ❌ explained | ❌ explained |
| Create/edit/delete batches | ❌ | ✅ own only, **verified only**, rules BR-01/07/08 | ❌ (monitors) |
| Batch status transitions | ❌ | ✅ own, state machine BR-06 | ❌ |
| View batch buyer lists | ❌ | ✅ own batches | ✅ via admin views |
| Crop CRUD | ❌ | ❌ | ✅ (delete guard BR-09) |
| Verify operators / manage users | ❌ | ❌ | ✅ |
| See other users' orders/payments | ❌ own only | ❌ own batches only | ✅ all |
| Analytics (aggregation stats) | Own cards only | Own stats | ✅ platform stats + chart |
| AI assistant | ✅ | ✅ (placement per assignment: navbar or dashboard) | — (not specified) |

*Consistency: roles, actions and constraints above are the assignment's; capabilities marked — are unspecified rather than forbidden-by-design, and must not be expanded without owner approval.*
