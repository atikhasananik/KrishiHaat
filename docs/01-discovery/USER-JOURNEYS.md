# User Journeys — KrishiHaat

> **Sources:** `docs/01-discovery/ASSIGNMENT-ANALYSIS.md` (§6 functional, §7 business rules BR-01…BR-14, §9–§11 auth/payment/AI) and the Assignment-10 brief.
> **State vocabulary (verbatim):** Batch `open → dispatched → delivered`, `open → cancelled`; Order `pending → confirmed → dispatched → delivered`, `pending → failed`, `confirmed → cancelled`; `paymentStatus: unpaid/paid/refund_pending`; Payment `VALID/FAILED/CANCELLED`; **Sold Out** = derived state (`open` ∧ `availableKg = 0`).
> Flowcharts use Mermaid `flowchart`. Diamonds are server-enforced decisions unless marked *(UI)*.

---

## J1 — Buyer Registration

**Actor:** new Buyer · **Goal:** create a `user` account and land in the Buyer dashboard. **Preconditions:** none (public).

1. Visitor opens `/register` (logged-in users are redirected to their own dashboard instead).
2. Fills Full Name, Email, Password, Phone, **District (64-district dropdown)**, Account Type = **User (Buyer)**. *(Operator choice diverges to J5.)*
3. Client validates: password ≥6 chars with ≥1 uppercase + ≥1 lowercase — errors shown **under the field**.
4. Submit → server/BetterAuth register. *(Server sanitises role: anything not `user`/`operator` is saved as `user` — BR-13.)*
5. Success → toast → redirect to `/dashboard/user`. Failure (e.g. email already exists) → error toast, stay on form.

```mermaid
flowchart TD
    A[Open /register] --> B{Already logged in?}
    B -- Yes --> C[Redirect to own dashboard]
    B -- No --> D[Fill form: name, email, password,<br/>phone, district, type=User]
    D --> E{Password rules pass?<br/>≥6, upper + lower}
    E -- No --> F[Inline errors under fields]
    F --> D
    E -- Yes --> G[Submit register]
    G --> H{Server accepts?<br/>role sanitised to user if invalid}
    H -- Yes --> I[Success toast → /dashboard/user]
    H -- No --> J[Error toast<br/>e.g. email already exists]
    J --> D
```

**System result:** `users` record with `role:'user'`, `isVerified:false` (relevant only to operators), profile fields as entered.

---

## J2 — Buyer Browsing & Ordering (incl. pre-order form)

**Actor:** Buyer (login required to order) · **Goal:** choose an open batch and submit a pre-order for N kg. **Preconditions:** batch `open`, `harvestDate` not passed, `availableKg > 0`.

1. Buyer lands on `/` (6 latest open batches) or `/batches` (all open; Challenge 1+3: search title/crop, filter category/district, sort price/date, paginate 9/page — all server-side, URL-persisted).
2. Opens `/batches/[id]`: image, crop/category, description, district, harvest date, price/kg, min order, delivery charge, available/total kg, operator summary. *(Missing id → 404 page.)*
3. **Pre-order Now gate:** logged-out → `/login` (returns here after login); Operator/Admin → button hidden/disabled with *"Only buyers can place orders."*; Sold Out / not-open / harvest-date-passed → disabled **with reason**.
4. Buyer completes form: Name + Email read-only (session), Phone, Delivery District, Delivery Address, Quantity (kg). Live total updates: `kg × pricePerKg + deliveryCharge`.
5. Client validates quantity (whole number, ≥ `minOrderKg`, ≤ `availableKg`); submit → continue to J3 (payment). Server re-validates everything (BR-03/04).

```mermaid
flowchart TD
    A[Browse Home or /batches<br/>search/filter/sort/paginate] --> B[Open batch details]
    B --> C{Batch exists?}
    C -- No --> D[Not Found page]
    C -- Yes --> E{Orderable?<br/>open ∧ harvest future ∧ kg left}
    E -- No --> F[Button disabled with reason<br/>Sold Out / closed / expired]
    E -- Yes --> G{Logged in as user?}
    G -- Logged out --> H[→ /login, return here after]
    H --> G
    G -- Operator/Admin --> I[Hidden/disabled:<br/>Only buyers can place orders]
    G -- Buyer --> J[Order form + live price summary]
    J --> K{Quantity valid?<br/>whole, ≥ min, ≤ available}
    K -- No --> L[Inline error, fix quantity]
    L --> J
    K -- Yes --> M[Submit → J3 Payment]
```

**System result (on submit):** order created `pending`/`unpaid` with unique `tranId` and server-calculated `totalAmount`; **no stock deducted yet** (BR-05).

---

## J3 — Buyer Payment (SSLCommerz sandbox)

**Actor:** Buyer + SSLCommerz · **Goal:** pay the full order amount; order becomes confirmed only on a *validated* payment. **Preconditions:** J2 submitted; order `pending`/`unpaid` exists.

1. Client calls protected API (e.g. `POST /api/orders`, JWT `verifyUser`). Server checks rules, calculates `totalAmount`, saves order + `tranId`, calls SSLCommerz init (`BDT`, buyer details, `success/fail/cancel_url` = **deployed server**).
2. Server returns `GatewayPageURL`; client redirects buyer to SSLCommerz.
3. **Success callback (server POST):** server validates via Validation API with `val_id` and checks amount + `tran_id` match the order.
   - VALID → save `VALID` payment record → **atomically** decrement `availableKg` (`$gte` guard, BR-12) → order `confirmed`/`paid` → redirect client `/payment/success`.
   - VALID but stock gone (oversell race lost) → keep VALID payment, order `cancelled`/`refund_pending`, redirect success page with *"sold out, refund pending"* message.
4. **Fail/Cancel callbacks:** order → `failed`, save `FAILED`/`CANCELLED` payment, redirect `/payment/fail` or `/payment/cancel` ("nothing charged" + back to batch).
5. Buyer views outcome page (batch, kg, amount, tranId) → **My Orders**.

```mermaid
flowchart TD
    A[Submit order API<br/>verifyUser JWT] --> B[Server: validate rules,<br/>compute totalAmount, save<br/>pending/unpaid + tranId]
    B --> C[SSLCommerz init<br/>amount BDT, prod callback URLs]
    C --> D[Redirect buyer to GatewayPageURL]
    D --> E{Outcome at SSLCommerz}
    E -- Success --> F[Server POST: Validate via val_id<br/>amount + tran_id match?]
    F -- Invalid --> G[Do NOT confirm<br/>treat as failed path]
    F -- Valid --> H[Save VALID payment record]
    H --> I{Atomic stock decrement<br/>availableKg ≥ qty?}
    I -- Yes --> J[Order confirmed/paid<br/>availableKg decreased]
    I -- No, sold out --> K[Order cancelled/refund_pending<br/>VALID payment kept for refund]
    J --> L[Redirect /payment/success]
    K --> L
    E -- Fail --> M[Order failed<br/>save FAILED payment]
    E -- Cancel --> N[Order failed<br/>save CANCELLED payment]
    G --> M
    M --> O[Redirect /payment/fail]
    N --> P[Redirect /payment/cancel]
```

**System results:** `payments` row for every attempt; stock changes **only** on validated payment (BR-05); `availableKg` can never go below 0 (BR-12).

---

## J4 — Buyer Order Tracking

**Actor:** Buyer · **Goal:** follow orders from confirmation to delivery (or failure/refund states). **Preconditions:** logged in as `user`.

1. Buyer opens `/dashboard/user`: stat cards (Total Orders, Active = confirmed+dispatched, Total Kg, Total Spent).
2. Opens `/dashboard/user/orders`: own orders only (image, batch title, farm, kg, total, harvest date, order-status badge, payment badge) with status filter (All/Confirmed/Dispatched/Delivered/Cancelled/Failed).
3. Statuses change **only** via J3 (payment) and J8 (operator fulfilment/cancel) — buyer cannot change them.
4. Buyer checks `/dashboard/user/payments` for every attempt (crop/batch, amount, tranId, method, VALID/FAILED/CANCELLED, date).
5. Terminal reads: `delivered`/`paid` (complete), `failed` (payment never succeeded), `cancelled`+`refund_pending` (harvest failed or oversell-lost — see **[Assumption A4]** in PRODUCT-VISION: payout mechanics unspecified).

```mermaid
flowchart TD
    A[Buyer dashboard] --> B[Overview stats<br/>orders, active, kg, spent]
    B --> C[My Orders<br/>filter by status]
    C --> D{Order status?}
    D -- confirmed --> E[After harvest:<br/>Operator dispatches → dispatched]
    E --> F[Operator delivers → delivered/paid]
    D -- pending --> G[Payment incomplete<br/>see payment result]
    D -- failed --> H[Payment failed/cancelled<br/>nothing charged]
    D -- cancelled --> I[Harvest failed or oversell lost<br/>paymentStatus = refund_pending]
    B --> J[Payment History<br/>all VALID/FAILED/CANCELLED attempts]
```

---

## J5 — Operator Registration

**Actor:** new Operator (farmer group) · **Goal:** create an `operator` account (not yet sellable). **Preconditions:** none (public); Admin verification comes later (J6).

1. Opens `/register`, fills the same fields as J1 plus Account Type = **Operator**, which reveals **Farm / Group Name (required)**.
2. Password rules + inline errors as J1.
3. Submit → saved with `role:'operator'`, `isVerified:false` (default), `farmName` stored.
4. Success toast → `/dashboard/operator`, where the **verification banner** is shown (J6/J7 gate).

```mermaid
flowchart TD
    A[Open /register] --> B[Fill form + type=Operator]
    B --> C{Farm/Group Name present?}
    C -- No --> D[Inline error: farm name required]
    D --> B
    C -- Yes --> E{Password rules pass?}
    E -- No --> F[Inline errors]
    F --> B
    E -- Yes --> G[Submit → saved role=operator,<br/>isVerified=false]
    G --> H[Dashboard + verification banner]
```

---

## J6 — Operator Verification (Admin-gated)

**Actors:** Admin (acts), Operator (beneficiary) · **Goal:** set `isVerified=true` so the Operator may sell. **Preconditions:** Operator registered (J5) with `isVerified=false`.

1. Admin opens `/dashboard/admin/users` (filter by role): sees the operator with verification status pending. *(Overview also shows the pending-operator count.)*
2. Admin clicks **Verify** (endpoint `PATCH /api/admin/users/:id/verify`, `verifyAdmin`).
3. Server sets `isVerified=true`. Operator's banner disappears; Add-Batch unblocks; batch create/change endpoints now pass the `verifyOperator` + `isVerified` gate.
4. Admin may **Unverify** later (re-blocks batch creation/changes per middleware rule). *(Assignment does not specify effects on existing batches — see note below.)*

```mermaid
flowchart TD
    A[Operator registers<br/>isVerified=false] --> B[Operator sees banner,<br/>Add-Batch blocked]
    B --> C[Admin: /dashboard/admin/users<br/>filter role=operator]
    C --> D[Admin clicks Verify]
    D --> E[PATCH admin verify<br/>verifyToken + verifyAdmin]
    E --> F[isVerified = true]
    F --> G[Banner gone<br/>may create batches]
    G --> H{Admin unverifies later?}
    H -- Yes --> I[isVerified = false<br/>batch writes blocked again]
    I --> C
```

> **Unspecified edge (do not invent behaviour):** the brief does not state what unverification does to *already-created* batches. Record a decision in `docs/04-architecture/AUTHORIZATION.md` during design; default-safe reading: it blocks new writes, existing batches remain visible/fulfillable. **[Assumption]**

---

## J7 — Operator Batch Creation (+ edit/delete while open)

**Actor:** verified Operator · **Goal:** publish an upcoming harvest as an `open` batch. **Preconditions:** `isVerified=true`; at least one `isActive` crop exists (Admin, J9).

1. Operator opens `/dashboard/operator/add-batch` (unverified → blocked with banner explanation).
2. Form: Crop (**dropdown of active crops only**), Title, Description, Image (ImgBB/host), District, Harvest Date (**future date**), Total Kg, Price/kg, Minimum Order kg, Delivery Charge — all numbers positive. Operator name/email/farmName shown read-only from session.
3. Optional AI assistance *(if the description-writer idea is the chosen AI feature — assignment allows any one feature; choice pending, ASSIGNMENT-ANALYSIS §12)*.
4. Submit (`verifyOperator` + `isVerified` + crop `isActive` checked server-side) → saved `status:'open'`, `availableKg = totalKg`, crop/operator snapshots copied → success toast.
5. **Edit** (only while `open`, pre-filled; `totalKg` ≥ kg already sold — BR-07). **Delete** only if no confirmed orders, behind a confirmation modal (BR-08).

```mermaid
flowchart TD
    A[Open add-batch] --> B{isVerified?}
    B -- No --> C[Blocked + banner text]
    B -- Yes --> D[Fill form<br/>active crop, future date,<br/>positive numbers]
    D --> E{Valid?}
    E -- No --> F[Field errors / toast]
    F --> D
    E -- Yes --> G[Submit<br/>verifyOperator + isVerified]
    G --> H{Crop isActive?}
    H -- No --> I[Rejected: inactive crop]
    H -- Yes --> J[Save batch open<br/>availableKg = totalKg]
    J --> K[Success toast → My Batches]
    K --> L[Edit while open only<br/>totalKg ≥ sold]
    K --> M[Delete only if<br/>no confirmed orders]
```

**System result:** batch appears publicly on Home/`/batches` (if `open` ∧ kg left) and is orderable via J2.

---

## J8 — Operator Order Fulfilment (dispatch / deliver / cancel)

**Actor:** verified Operator (batch owner) · **Goal:** move a batch through fulfilment; every order follows. **Preconditions:** batch owned by operator; transitions only per state machine (BR-06).

1. Operator opens `/dashboard/operator/my-batches/[id]`: buyer list (buyer name, phone, delivery district/address, kg, amount, order + payment status) + summary (total orders, kg sold, kg left, revenue).
2. **Mark Dispatched** (`open → dispatched`): all `confirmed` orders of the batch → `dispatched`.
3. **Mark Delivered** (`dispatched → delivered`): `dispatched` orders → `delivered`. Batch is final.
4. **Cancel Batch** (`open → cancelled`, confirmation modal warning paid orders become Refund Pending): confirmed orders → `cancelled`, `paymentStatus → refund_pending`. Batch is final.
5. Any other transition (e.g. `open → delivered`, editing a dispatched batch, acting on someone else's batch) is rejected.

```mermaid
flowchart TD
    A[My Batches → batch buyer list] --> B{Batch status?}
    B -- open --> C{Operator action}
    C -- Mark Dispatched --> D[Batch dispatched<br/>confirmed orders → dispatched]
    C -- Cancel Batch + confirm --> E[Batch cancelled<br/>confirmed orders → cancelled<br/>paymentStatus = refund_pending]
    C -- Edit / Delete --> F{Rules pass?<br/>open only, totalKg≥sold,<br/>no confirmed orders to delete}
    D --> G{Operator action}
    G -- Mark Delivered --> H[Batch delivered<br/>dispatched orders → delivered]
    H --> I[FINAL - no further transitions]
    E --> I
    B -- delivered/cancelled --> I
    B -- dispatched --> G
```

**Buyer-visible effect:** J4 badges/trackers update without buyer action; refund-pending orders show the yellow/red payment badge with the batch-cancel reason being harvest failure. **[Assignment]**

---

## J9 — Admin Management

**Actor:** Admin · **Goal:** keep crops, operators, users, batches and money trustworthy and observable. **Preconditions:** seeded/provisioned `admin` account **[Assumption A6]**.

1. **Crops** (`/dashboard/admin/crops`): create/edit (name unique, category enum, image, season, description), activate/deactivate; **delete only if no batch uses it** — else error toast, deactivate instead (BR-09).
2. **Users** (`/dashboard/admin/users`): table (photo, name, email, role, district, joined, operator verification), filter by role; **Verify/Unverify** operators (→ J6).
3. **Batches** (`/dashboard/admin/batches`): read-only all-batches table (operator, crop, harvest date, sold/total, status) + status filter. *(Admin monitors; fulfilment stays with the Operator.)*
4. **Transactions** (`/dashboard/admin/transactions`): all payment records (tranId, buyer, operator, crop, amount, method, status, date) + status filter; total VALID revenue headline.
5. **Overview** (`/dashboard/admin`): aggregation stats — Total Users, Total Operators (+ pending count), Total Batches, Total Revenue — plus one aggregation chart (e.g. revenue by category / orders per month).

```mermaid
flowchart TD
    A[Admin login] --> B[Overview: aggregation stats<br/>+ chart]
    B --> C{Crop management}
    C --> D[Create/edit crop]
    D --> E{Delete requested?}
    E -- Used by batch --> F[Blocked: deactivate instead]
    E -- Unused --> G[Delete crop]
    C --> H[Activate / Deactivate]
    B --> I[User management<br/>filter by role]
    I --> J[Verify / Unverify operator<br/>→ J6]
    B --> K[All Batches: read-only<br/>+ status filter]
    B --> L[Transactions: all payments<br/>+ status filter + VALID total]
```

---

## Consistency Check

- Every journey uses only assignment states/terms (header of this document) and rules BR-01…BR-14 from `ASSIGNMENT-ANALYSIS.md` §7.
- No journey introduces unapproved features: ratings, PDF invoices, language toggle, dark mode and second-AI ideas appear nowhere as committed steps (the J7 AI note is explicitly conditional on the pending AI-feature choice).
- Unspecified behaviours are called out rather than invented: refund *payout* mechanics (J3/J4, Assumption A4), unverify-effects on existing batches (J6), and first-admin provisioning (J9/A6).
- Cross-references: roles/permissions → `PERSONAS.md`; business model/scope → `PRODUCT-VISION.md`.
