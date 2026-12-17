# Assignment Analysis — KrishiHaat (Assignment-10, Category 0008)

> **Source of truth:** Assignment-10 brief (Farm-to-Home Harvest Pre-Order Platform), Total Marks **60 = Main Part 50 + Challenge Part 10**.
> **Status of this document:** Discovery analysis only. No features implemented, no packages installed, no application code modified.
> **Owner decision recorded 2026-12-17:** MongoDB is accessed with the **native MongoDB driver, not Mongoose** — this overrides the assignment's Mongoose wording (see §3, §13.1, §15).

---

## 1. Project Summary

**KrishiHaat** is a full-stack, role-based farm-to-home harvest **pre-order** platform for Bangladesh.

- A verified **Operator** (farmer cooperative / agro-entrepreneur) posts an upcoming **Harvest Batch** (e.g. *"Rajshahi Himsagar Mango, 2,000 kg, harvest 10 June, BDT 120/kg"*).
- **Buyers** (city users) pre-order N kg and pay online in full **before harvest** via **SSLCommerz (sandbox)**.
- Available kg decreases only after a *validated* payment; at 0 the batch is **Sold Out**.
- The Operator fulfils **Open → Dispatched → Delivered** (all batch orders follow); on harvest failure the Operator **cancels**, and paid orders become **Refund Pending**.
- **Admin** manages the crop master list, verifies operators, manages users, monitors batches/transactions, and sees platform analytics.
- An **AI feature powered by Google Gemini** (server-side only) assists buyers/operators in-app.
- Dashboards show statistics built with **MongoDB aggregation pipelines**.

**Why it exists:** Bangladeshi produce passes through 3–4 middlemen; farmers get low prices, buyers pay more for untraceable produce. Pre-orders give farmers known demand + pre-harvest payment, and buyers fresh, traceable produce at a fair price.

**Brief references:** Demo live-link placeholder `https://krishihaat.vercel.app`; design inspiration only (Chaldal, Khaas Food, LocalHarvest, ThemeForest organic templates) — copying any site, or submitting a project similar to module/conceptual/assignment work, risks **0 marks**.

---

## 2. Existing Workspace Inspection (verified on disk)

Workspace root `/home/atik/Desktop/KrishiHaat` is **not** itself a git repo. It contains three areas:

### 2.1 Frontend — `krishihaat/` (Next.js client)

| Item | Observed state |
|---|---|
| Framework | Next.js **16.5.2** (App Router), React **19.3.1**, TypeScript `^5` |
| Styling | Tailwind CSS v4 (`@tailwindcss/turbopack` 4.3.3; `@import "tailwindcss"` in `src/app/globals.css`) |
| App code | Stock `create-next-app` template only: `src/app/layout.tsx`, `src/app/page.tsx`, `globals.css`, `favicon.ico` (+ boilerplate SVGs in `public/`) |
| Installed (prod) deps | `next`, `react`, `react-dom` **only** — no BetterAuth client, Motion, Recharts, toast, query, or UI library yet |
| Config | `next.config.ts` (React Compiler + Turbopack CSS rule + `agentFeedback`), `tsconfig.json` (`@/*` → `./src/*`), ESLint 10 |
| Env | **No `.env.local`** exists |
| Git | Initialised; **1 commit** (`4c43844 Initial commit from Create Next App`). Assignment requires **≥20 meaningful client commits** |

### 2.2 Backend — `KrishiHaat-Server/` (Express server)

| Item | Observed state |
|---|---|
| Framework | Express **5.3.0**, TypeScript `^7`, ESM (`"type":"module"`, `nodenext`), `tsx` for dev |
| App code | Skeleton only: `src/app.ts` (permissive `cors()`, JSON parser, mounts router at `/api/v1`), `src/server.ts` (listens on `PORT`), `src/routes/index.ts` (single `GET /` → `{msg:"server is running..."}`) |
| Empty directories present | `src/config/`, `src/middlewares/`, `src/utils/`, `src/modules/{ai,auth,batch,crop,dashboard,order,payment,user}/`, `docs/` — all currently **empty** |
| Installed (prod) deps | `cors`, `dotenv`, `express`, **`mongodb ^7.10.1`** (native driver — consistent with owner decision), `tsx` |
| Env | `.env` exists, contains **only `PORT`** (key names inspected; no secrets read into this document) |
| Git | **Not a git repository** (no `.git`). Assignment requires **≥12 meaningful server commits**; repo must be initialised |
| Build config risk | `tsconfig.json` sets `"noEmit": true` while `start` runs `node dist/server.js` and `build` runs `tsc` — as-is, production build emits nothing. Must be resolved before deployment (separate build config or run via `tsx`) |

### 2.3 Documentation — `docs/`

Pre-created scaffold (2026-12-17), every file currently a 1-line `# Title` stub (37 files):

```
docs/reference/assignment-10.md          ⚠ STUB ONLY — full brief text is NOT stored here yet (see §16)
docs/01-discovery/                       PRODUCT-VISION, PERSONAS, USER-JOURNEYS, COMPETITOR-RESEARCH (+ this file)
docs/02-requirements/                    PRD, BRD, SRS, ACCEPTANCE-CRITERIA, REQUIREMENTS-TRACEABILITY
docs/03-research/                        TECHNICAL-RESEARCH, DOCUMENTATION-REGISTER
docs/04-architecture/                    ARCHITECTURE, FOLDER-STRUCTURE, DATABASE, API-SPEC, AUTHENTICATION, AUTHORIZATION
docs/05-business-workflows/              ORDER-LIFECYCLE, PAYMENT-FLOW, INVENTORY-MANAGEMENT
docs/06-security/                        SECURITY, THREAT-MODEL
docs/07-design/                          DESIGN-DIRECTION, PAGE-INVENTORY, COMPONENT-PLAN
docs/08-testing/                         TEST-PLAN, CRITICAL-TEST-CASES
docs/09-planning/                        ROADMAP, SPRINT-PLAN, RISKS, DEFINITION-OF-DONE
docs/decisions/                          ADR-001-ARCHITECTURE, ADR-002-DATABASE, ADR-003-AUTHENTICATION, ADR-004-PAYMENT
docs/PROJECT-CONTEXT.md
AGENTS.md (root), README.md (root stubs)
```

**Gap summary:** ~0% of the assignment is implemented in either app. All routes, auth, DB layer, payments, AI, dashboards and seed data are net-new work.

---

## 3. Mandatory Technology Stack

### 3.1 As required by the assignment + owner instruction

| Layer | Technology | Status / notes |
|---|---|---|
| Frontend framework | **Next.js (App Router)** — installed **16.5.2** | ⚠ Next 16 has breaking changes vs training data; read `krishihaat/node_modules/next/dist/docs/` before coding (per `krishihaat/AGENTS.md`) |
| Frontend language | TypeScript (client already TS; server TS) | Assignment: "TypeScript (if enough knowledge) / JavaScript" for backend — TS chosen |
| Styling / UI | Tailwind CSS + one of HeroUI / DaisyUI / shadcn/ui | Tailwind v4 installed; UI kit **not yet chosen/installed** |
| Animation | **Motion (framer-motion)** — mandatory on banner + batch cards | Not installed |
| Charts | Recharts (or any chart lib) for Admin overview | Not installed |
| Toasts | sonner or react-hot-toast | Not installed |
| Backend | **Node.js + Express.js, separate server**, modular pattern (Module 57): feature modules each with route/controller/service/model-equivalent | Express 5 installed; modules not yet built |
| Database | **MongoDB — native driver (owner decision)** | `mongodb ^7.10.1` already installed ✅ (see deviation below) |
| Database — assignment wording | "MongoDB with Mongoose… Create a Mongoose model for each [collection] inside its module" | ❌ **DEVIATION (owner, 2026-12-17): native driver instead of Mongoose** |
| Auth | **BetterAuth** (MongoDB adapter, `additionalFields`) + **JWT with role-based auth** (Challenge 2) | Not installed on either side |
| Payment | **SSLCommerz sandbox** (Module 59 pattern) | Not integrated; no store credentials present |
| AI | **Google Gemini API** (Module 61 pattern), key **server-only** | Not integrated; no API key present |
| Images | ImgBB or any image host (user/batch/crop images) | Not wired |
| Hosting (implied) | Client → Vercel (brief cites `krishihaat.vercel.app`); server → public HTTPS host for SSLCommerz callbacks | **Not deployed** from this code; host for server **undecided** (§16) |

### 3.2 Deviation record — native driver instead of Mongoose

- **Decision:** Use the official MongoDB Node.js driver (`mongodb` package) directly. Each module exposes a typed **collection/service/repository layer** (query builders, validation, ObjectId handling) instead of Mongoose models/schemas.
- **Consequences to design for:** schema validation must be hand-written (or a validator such as Zod) in each service; no Mongoose middleware/hooks/populate — joins are manual `$lookup`/second queries or snapshot fields (the assignment's snapshot-field design already minimises joins); indexes must be created explicitly; `ObjectId` conversion/validation is manual; aggregation pipelines are native anyway (no loss there).
- **Examiner risk:** the brief explicitly says *"Create a Mongoose model for each one inside its module"* and lists "MongoDB with Mongoose" in the tech stack. A strict examiner could deduct marks. **Mitigation:** record rationale in `docs/decisions/ADR-002-DATABASE.md`, mirror the model-per-module structure as `*.collection.ts`/`*.service.ts` with TypeScript interfaces per collection, and document the substitution in the README. Confirm with instructor if marks-critical (§16 Q1).

---

## 4. Role Definitions & Permissions

| Role | Who | Can do | Cannot / constraints |
|---|---|---|---|
| **User (Buyer)** — default role | Registered buyer (also default for Google sign-in) | Browse open batches; view details; place pre-orders (N kg) + pay via SSLCommerz; track own orders; view own payment history; use AI feature; update own profile | Order only as logged-in `user` (operator/admin blocked with message); see only own orders/payments |
| **Operator (Farmer group)** | Farmer cooperative / agro-entrepreneur; chooses Operator at registration + `farmName` required | After Admin verification (`isVerified=true`): create/edit/delete own batches, move batch status, view buyer list per batch, cancel failed batch; use AI feature | Before verification: login + dashboard visible but **banner shown, Add-Batch blocked**; only own batches/orders visible; edit only while `open`; delete only with no confirmed orders |
| **Admin** | Platform administrator (cannot be self-registered — server forces any non-`user`/`operator` registration role to `user`) | Full crop CRUD (+activate/deactivate); verify/unverify operators; manage all users; monitor all batches + transactions; platform analytics | Crop deletion blocked when referenced by a batch (deactivate instead); read-only toward batches (monitors; fulfilment is operator's) |

**Registration role rule (server-enforced):** accepted inputs are `user` | `operator` only; anything else (incl. `admin`) is saved as `user`.

---

## 5. Business Requirements

1. Shorten the farm→city chain (3–4 middlemen today) via direct pre-orders with traceability (farm, district, harvest date).
2. Farmers get demand certainty + payment **before** harvest; buyers get freshness (picked after order) at fair price.
3. Trust through verified operators, transparent pricing (price/kg + flat delivery charge), and visible stock (`availableKg`).
4. Platform must *look complete* with realistic seed data so an examiner can test every flow quickly.
5. Recruiters must be impressed by design quality (no misaligned/"gobindo" layout) and originality (no copying inspiration sites).

---

## 6. Functional Requirements (by area)

### 6.1 Public site (Main Layout: Navbar + Footer)

- **Navbar:** KrishiHaat logo (leaf/basket) identical style/size everywhere; public links `Home /`, `Harvest Batches /batches`, `AI Assistant` (if AI has a page), `About /about`; logged-out → **Login + Register** buttons; logged-in → profile image with dropdown (name, **role badge**, correct **Dashboard** link, **Logout**); sticky, active-route highlight, hamburger on mobile.
- **Footer:** logo + tagline, quick links, crop categories, contact (email/phone/address), copyright year, social links with **new X logo** (not Twitter bird).
- **Home `/`:** Hero (headline e.g. "Pre-order This Season's Harvest, Straight From the Farmer", subtitle, CTAs **Browse Harvests** `/batches` + **Sell Your Harvest** `/register`); **Motion** animation (banner + cards); **Open Harvest Batches** = 6 latest `open` & `availableKg>0`, equal-size cards (image, title, crop, district, harvest date, price/kg, available kg, farm name, View Details); **How It Works** 4 steps (Choose a Harvest → Pre-order in kg → Pay Securely → Delivered After Harvest); **Extra Section 2** (own design, theme-matched — e.g. Crops in Season, Top Districts, Why Buy From Farmers, Testimonials; static data allowed).
- **Harvest Batches `/batches`:** all `open` batches, responsive grid **3/2/1** columns, same card as Home; `availableKg=0` → **Sold Out** badge + order disabled; friendly empty state. (Search/filter/sort/pagination = Challenge, §11.)
- **Batch Details `/batches/[id]`:** large image, title, crop + category, description, district, harvest date, price/kg, min order, delivery charge, available/total kg (progress bar desirable), operator summary (farm, operator name, district); missing batch → Not Found page.
- **About `/about`:** public "About / How it works" page.
- **Not Found:** custom farm-themed 404 (`not-found.tsx`) + Back to Home; also used for unknown batch/order ids.

### 6.2 Authentication flows

- **Register `/register`:** Full Name, Email, Password, Phone, **District dropdown (all 64 districts)**, Account Type (User|Operator; Operator ⇒ Farm/Group Name required). Password rules with inline errors: ≥6 chars, ≥1 uppercase, ≥1 lowercase. Success toast → own dashboard; failure (e.g. duplicate email) → error toast.
- **Login `/login`:** email+password with validation + wrong-credentials toast; **Google login** via BetterAuth (role defaults `user`); post-login redirect to originally requested page, else own dashboard.
- **Logged-in users** hitting `/login`/`/register` → sent to their dashboard.
- **Unverified operator:** may log in; dashboard banner *"Your account is waiting for admin verification. You can create batches after you are verified."*; Add-Batch blocked until `isVerified=true`.

### 6.3 Pre-order flow (users only)

- **Pre-order Now** on details page: logged-out → `/login` then back; operator/admin → hidden/disabled + *"Only buyers can place orders."*; sold-out / not-open / harvest-date-passed → disabled **with reason**.
- **Form:** Name + Email read-only (from session), Phone, Delivery District, Delivery Address, Quantity (kg). **Live price summary** while typing: `kg × pricePerKg + deliveryCharge = total`.
- **Validation (client AND server):** whole number, ≥ `minOrderKg`, ≤ `availableKg`.
- **Submit:** server recalculates total, creates order `pending`/`unpaid` + unique `tranId`, starts SSLCommerz payment (§9).

### 6.4 Dashboards (separate Dashboard Layout: collapsible sidebar + top bar with photo/name/role + Home link; sidebar menu varies by role)

**User — `/dashboard/user`:** stat cards (Total Orders, Active Orders = confirmed+dispatched, Total Kg Purchased, Total Spent BDT).
**User — `/dashboard/user/orders`:** own orders table/cards (image, batch title, farm, kg, total, harvest date, order-status badge, payment badge Unpaid/Paid/Refund Pending; per-status colours) + status filter (All/Confirmed/Dispatched/Delivered/Cancelled/Failed).
**User — `/dashboard/user/payments`:** own `payments` history (batch/crop, amount, tranId, method, VALID/FAILED/CANCELLED, date).

**Operator — `/dashboard/operator`:** unverified banner if applicable; aggregation stats (Total Batches, Open Batches, Total Kg Sold, Total Revenue = Σ VALID payments for operator's batches).
**Operator — `/dashboard/operator/add-batch`:** verified-only; validated form (Crop dropdown of *active* crops, Title, Description, Image, District, future Harvest Date, Total Kg, Price/kg, Min Order kg, Delivery Charge; positive numbers); operator name/email/farm read-only from session; saves `open`, `availableKg=totalKg`; success toast.
**Operator — `/dashboard/operator/my-batches`:** own batches table (image, title, crop, harvest date, sold/total kg, price/kg, status badge); **Edit only while `open`** (pre-filled; `totalKg` ≥ kg already sold); **Delete** only with no confirmed orders (+ confirmation modal); status buttons per state machine (§7); **Cancel Batch** with modal warning paid orders → Refund Pending; **View Orders** → buyer list.
**Operator — `/dashboard/operator/my-batches/[id]`:** buyer list for one batch (buyer name, phone, delivery district/address, kg, amount, order + payment status) + summary header (total orders, kg sold, kg left, revenue).

**Admin — `/dashboard/admin`:** aggregation stats (Total Users, Total Operators + *pending-verification count*, Total Batches, Total Revenue BDT) + **1 chart** from aggregation (e.g. revenue by crop category / orders per month; Recharts).
**Admin — `/dashboard/admin/crops`:** full CRUD table (image, name, category, season, Active/Inactive); add/edit modal-or-page; activate/deactivate; delete only if unused (else error toast).
**Admin — `/dashboard/admin/users`:** all users (photo, name, email, role, district, joined, operator verification status); filter by role; **Verify/Unverify** operator.
**Admin — `/dashboard/admin/batches`:** read-only all-batches table (operator, crop, harvest date, sold/total, status) + status filter.
**Admin — `/dashboard/admin/transactions`:** all payments (tranId, buyer, operator, crop, amount, method, status, date) + status filter; **total valid revenue** shown above table.

**Shared — `/dashboard/profile` (all roles):** update Name, Photo, Phone, District, Address (+ Farm Name for operators); Email + Role read-only; navbar/topbar reflect new name/photo **without re-login**.

### 6.5 Cross-cutting functional requirements

- **Loading:** custom loading/skeleton (`loading.tsx`/spinner) on public + dashboard routes.
- **Toasts** (sonner/react-hot-toast) for register/login/logout, every CRUD, status changes, payments, errors — **no browser alerts**.
- **Empty states** friendly; **confirmation modals** before delete/cancel.
- **Seed data (live site must look complete):** ≥8 crops, ≥2 verified operators, ≥10 batches (incl. sold-out, dispatched, delivered), a few paid orders.

---

## 7. Business Rules (numbered — enforce server-side)

| # | Rule |
|---|---|
| BR-01 | Only `isVerified=true` operators can create batches; only from crops with `isActive=true`. |
| BR-02 | Buyer can order only from `open` batches whose `harvestDate` has not passed. |
| BR-03 | `quantityKg` is a whole number, ≥ `minOrderKg`, ≤ `availableKg` (checked client **and** server). |
| BR-04 | `totalAmount = quantityKg × pricePerKg + deliveryCharge` is **always calculated on the server**, never trusted from client. |
| BR-05 | `availableKg` decreases **only after validated payment**; at 0 → Sold Out, unorderable. |
| BR-06 | Batch state machine: `open→dispatched` (its confirmed orders → `dispatched`); `dispatched→delivered` (orders → `delivered`); `open→cancelled` (confirmed orders → `cancelled`, `paymentStatus→refund_pending`). `delivered`/`cancelled` are final; any other transition is rejected. Only the owning operator may transition. |
| BR-07 | Operator can edit a batch only while `open`; `totalKg` may not go below kg already sold. |
| BR-08 | Batch deletable only if it has **no confirmed orders**. |
| BR-09 | Crop used by any batch cannot be deleted — Admin must deactivate (`isActive=false`) instead. |
| BR-10 | Visibility scoping: buyer sees only own orders; operator sees only own batches + their orders; Admin sees all. Always scope by token/session identity, never by client-supplied email. |
| BR-11 | Order created as `pending`/`unpaid` with unique `tranId` **before** payment; payment outcome drives transitions (`confirmed`/`paid`, or `failed`). |
| BR-12 | **No overselling (Challenge 4):** stock decrement is a single atomic conditional update; if stock is gone at validation time, order → `cancelled`/`refund_pending` (VALID payment record retained for refund) with a clear buyer message. Never read-modify-write `availableKg` in JS. |
| BR-13 | Registration role sanitisation: non-`user`/`operator` role input ⇒ saved as `user`; Admin cannot self-register. |
| BR-14 | Harvest date on batch create must be a future date; all numeric inputs positive. |

---

## 8. Database Requirements

**Exactly 5 application collections:** `users`, `crops`, `batches`, `orders`, `payments` (BetterAuth's auto `session`/`account`/`verification` collections are not counted; BetterAuth's `user` collection **is** `users`, extended via `additionalFields`).

| Collection | Creator | Purpose |
|---|---|---|
| `users` | BetterAuth register / profile update / Admin | Every account, role, profile; operator farm + verification flag |
| `crops` | Admin (full CRUD) | Master crop list batches are created from |
| `batches` | Verified Operator | One upcoming harvest of one crop; capacity + price |
| `orders` | User | Buyer's pre-order of N kg from one batch; status follows batch |
| `payments` | SSLCommerz flow | Every transaction attempt (VALID/FAILED/CANCELLED) |

### 8.1 Field specifications (assignment verbatim, condensed)

- **users:** `_id`, `name`, `email`, `image`, `role: 'user'|'operator'|'admin'` (default `'user'`), `phone`, `district` (1 of 64), `address`, `farmName` (operators), `isVerified` (operators, default `false`), `createdAt`.
- **crops:** `_id`, `name` (**unique**), `category: 'Fruit'|'Vegetable'|'Rice & Grain'|'Fish'|'Honey & Dairy'|'Spice'`, `image`, `season` (e.g. "May to July"), `description`, `isActive` (default `true`), `createdAt`.
- **batches:** `_id`, `cropId` (ref), `cropName`+`category` (copied), `title`, `description`, `image`, `district`, `harvestDate`, `totalKg`, `availableKg` (=`totalKg` at create), `pricePerKg`, `minOrderKg`, `deliveryCharge`, `status:'open'|'dispatched'|'delivered'|'cancelled'` (default `open`), `operatorName`/`operatorEmail`/`farmName` (copied from session), `createdAt`.
- **orders:** `_id`, `batchId` (ref), `batchTitle`/`cropName`/`image`/`harvestDate` (copied), `operatorEmail`/`farmName` (copied), `buyerName`/`buyerEmail` (session), `buyerPhone`/`deliveryAddress`/`deliveryDistrict` (form), `quantityKg`, `pricePerKg`+`deliveryCharge` (copied at order time), `totalAmount` (server-calculated), `status:'pending'|'confirmed'|'dispatched'|'delivered'|'failed'|'cancelled'` (default `pending`), `paymentStatus:'unpaid'|'paid'|'refund_pending'` (default `unpaid`), `tranId` (unique), `createdAt`.
- **payments:** `_id`, `orderId`+`batchId` (refs), `tranId` (= order's), `valId` (VALID only), `amount`, `currency:'BDT'`, `status:'VALID'|'FAILED'|'CANCELLED'`, `cardType` (e.g. bKash/VISA), `buyerEmail`/`operatorEmail`/`cropName` (copied), `createdAt`.

### 8.2 Relationships

`crops 1—n batches` (`batches.cropId`) · `users(operator) 1—n batches` (`batches.operatorEmail`) · `batches 1—n orders` (`orders.batchId`) · `users(buyer) 1—n orders` (`orders.buyerEmail`) · `orders 1—n payments` (`payments.orderId`, `tranId`).

### 8.3 Native-driver adaptation (owner decision)

No Mongoose schemas/models. Equivalent per-module layer: TypeScript interfaces mirroring §8.1 + a collection accessor (`db.collection('batches')` etc.), explicit index creation (unique: `crops.name`, `orders.tranId`; query indexes on `batches.status/harvestDate/district/category`, `orders.buyerEmail/batchId`, `payments.tranId`), manual `ObjectId` parsing/validation, service-level field validation, aggregation via driver pipelines. BetterAuth's MongoDB adapter works with the native driver directly.

### 8.4 Operator/Admin statistics (MongoDB aggregation, Module 60 pattern)

Operator overview + Admin overview (incl. chart series, pending-operator count `isVerified=false ∧ role=operator`, total valid revenue) must be computed with `$match/$group/$sum` pipelines — not client-side reductions.

---

## 9. Backend Requirements

- **Modular pattern (Module 57):** feature modules — e.g. `modules/crop`, `modules/batch`, `modules/order`, `modules/payment`, `modules/ai` — each with its own **route, controller, service, and model-equivalent** (native collection accessor + types, per §3.2). (Workspace already contains empty `modules/{ai,auth,batch,crop,dashboard,order,payment,user}` dirs — `dashboard` is extra vs the brief's examples; keep or fold into admin/operator stats service.)
- **Security of config:** all secrets in server `.env` (MongoDB, BetterAuth, JWT, SSLCommerz, Gemini). Gemini key **server-only, never in client**.
- **API prefix decision needed:** brief examples use `/api/orders`, `/api/batches…`; existing skeleton mounts at **`/api/v1`** (`src/app.ts`). Pick one and use consistently (§15).
- **Required endpoints** (from Main + Challenge-2 tables):

| Endpoint | Access (middleware) |
|---|---|
| `GET /api/batches` · `GET /api/batches/:id` · `GET /api/crops` | Public |
| `POST /api/orders` · `GET /api/orders/my` · `GET /api/payments/my` · `POST /api/ai/...` | `verifyToken + verifyUser` |
| `POST /api/batches` · `PATCH /api/batches/:id` · `DELETE /api/batches/:id` · `PATCH /api/batches/:id/status` · `GET /api/batches/:id/orders` · `GET /api/operator/stats` | `verifyToken + verifyOperator` (+ `isVerified` for create/change) |
| `POST/PATCH/DELETE /api/crops` · `GET /api/admin/users` · `PATCH /api/admin/users/:id/verify` · `GET /api/admin/batches` · `GET /api/admin/payments` · `GET /api/admin/stats` | `verifyToken + verifyAdmin` |
| SSLCommerz init + success/fail/cancel (+IPN) callbacks | Server-to-server (validated by `val_id`); init itself behind `verifyUser` |
| Auth (BetterAuth handler) + JWT issuance | BetterAuth routes (client → server) |

- **Batch list query (Challenges 1+3):** server-side `search` (title/cropName), `category`, `district` filters, `sort` (`price-asc`/`price-high`/`harvest-soonest`), `page`/`limit=9` with `{batches,total,page,totalPages}` response; filters live in URL search params.
- **Atomic oversell guard (Challenge 4):** `findOneAndUpdate({_id, status:'open', availableKg:{$gte:qty}}, {$inc:{availableKg:-qty}})`; `null` ⇒ refund-pending path (BR-12).
- **Validation:** re-validate everything server-side (quantity rules, future harvest date, positive numbers, role sanitisation, ownership on edits/status changes); consistent JSON error shape; no stack traces to client.

---

## 10. Authentication & Authorization Requirements

- **BetterAuth + MongoDB adapter** on the server; **additionalFields:** `role, phone, district, address, farmName, isVerified` (defaults `role='user'`, `isVerified=false`).
- **JWT layer (Challenge 2 / Module 62):** after login the client obtains a JWT and sends `Authorization: Bearer <token>` on every protected request. Server middlewares:
  - `verifyToken` — verify JWT, attach user email to `req.user`; missing/invalid ⇒ **401**.
  - `verifyUser` / `verifyOperator` / `verifyAdmin` — load user by token email, check role (+`isVerified` for operator batch create/change); mismatch ⇒ **403**.
- **Data scoping rule:** filter by `req.user.email` from the token — never by email in URL/body.
- **Google login** via BetterAuth; Google users get role `user`.
- **Route protection:** logged-out → `/login`; wrong-role → own dashboard or Forbidden page; logged-in users bounced from `/login`/`/register` to dashboard. **Reloading any private route while logged in must NOT redirect to Login** (named 0-mark trap — session/JWT must be rehydratable from cookie/storage before guards fire).
- **Passwords:** server-side hashing is BetterAuth's responsibility; client enforces ≥6 chars + upper + lower with inline errors (server should mirror).

---

## 11. Payment Requirements (SSLCommerz Sandbox)

1. Client `POST`s order to a protected endpoint (e.g. `POST /api/orders` / `POST /api/payment/init`).
2. Server: validate rules → compute `totalAmount` → save order `pending`/`unpaid` + unique `tranId` (`currency:'BDT'`, buyer details) → call SSLCommerz init API with `success_url`/`fail_url`/`cancel_url` **pointing to the deployed server (never localhost)** → return `GatewayPageURL` → client redirects buyer.
3. **Success callback (server POST):** validate with SSLCommerz **Validation API** using `val_id`; check amount + `tran_id` match the order. Only if VALID: create VALID `payments` record, order → `confirmed`/`paid`, **atomically** decrement `availableKg` (BR-12 oversell path if stock vanished), redirect to client `/payment/success`.
4. **Fail/Cancel callbacks:** order → `failed`, save FAILED/CANCELLED payment record, redirect `/payment/fail` or `/payment/cancel`.
5. **Client pages:** `/payment/success` (batch, kg, amount, tranId + My Orders button); `/payment/fail` + `/payment/cancel` ("nothing charged" + back to batch).
6. **Never trust client-sent amounts.** Test with SSLCommerz sandbox cards / mobile-banking test numbers.
7. Deployment: production domain must be in server CORS + BetterAuth `trustedOrigins`; callbacks on prod server domain.

---

## 12. AI Requirements (Mandatory — pick ≥1 feature)

- **Server-side only:** Gemini API key in server `.env`; client calls own API (`POST /api/ai/...`), **never** Gemini directly. Dedicated `modules/ai`.
- **System instruction:** model acts as KrishiHaat assistant, stays on-topic.
- **Real data grounding:** send relevant DB data (open batches, crop list) with the prompt where sensible — answers must be about *this* platform.
- **UI:** clean interface, **loading state** while thinking, **friendly error** on failure/free-tier limit.
- **Placement:** reachable from navbar or dashboard; README must describe the feature.
- **Suggested ideas (choose one or invent):** (a) *Harvest Assistant chatbot* for buyers — recommends real open batches ("10 kg mango in Dhaka this month"); (b) AI batch-description writer for operators (Add-Batch page); (c) storage/recipe tips per crop (batch details); (d) AI price suggestion for operators. **Recommendation (analysis only): (a)** — most demonstrable, navbar-reachable, naturally grounded in batch data; (b) is the cheapest second feature.

---

## 13. Non-Functional Requirements

| Area | Requirement |
|---|---|
| Responsive | Mobile / tablet / desktop for public site **and** dashboards; dashboard collapsible sidebar; grid 3→2→1 |
| Consistency | Same logo style/size, heading style, button style, badge colours, image sizes/spacing across **all** pages/dashboards |
| Performance/UX | Equal-height batch cards; skeletons/loading states; no reload errors on any route; no logged-in bounce to Login on reload |
| Reliability | Production server returns no CORS/404/504 errors; SSLCommerz callbacks work on prod domains |
| Security | Secrets only in env vars (client `.env.local`, server `.env`); role checks server-side; ownership checks; server-side total calculation; payment validation via `val_id` |
| Maintainability | Modular server pattern; meaningful commit history (below); README with packages list |
| Originality | Own design; inspiration sites for ideas only; similarity to module/conceptual/assignment projects ⇒ **0** |

---

## 14. UI/UX Requirements

- **Theme:** farm-to-home, trust-building; colour contrast pleasing to the eye; proper alignment/spacing everywhere (brief's anti-"gobindo design" rule); consistent heading font/size/colour; readable paragraph spacing.
- **Motion:** framer-motion entrance/scroll-reveal/hover at least on hero banner + batch cards.
- **Components:** sticky navbar (active route, avatar dropdown, role badge, hamburger); footer (tagline, quick links, categories, contact, X logo, year); equal-size cards; progress bar for sold/total kg; status badges with consistent colours across dashboards; stat cards + 1 Admin chart; confirmation modals; toast notifications; empty states; custom 404 with farm illustration.
- **Forbidden states:** only-buyers note for operator/admin on order button + reason-disabled states (sold out/closed/expired harvest).
- **Resources cited by brief:** uiverse.io, devmeetsdevs.com, bootcamp.uxdesign.cc, themeforest.net, codecanyon.net (inspiration only).

---

## 15. Security Requirements

- Env-var management: client secrets pattern `.env.local`; server `.env` for MongoDB/BetterAuth/JWT/SSLCommerz/Gemini. **Gemini key must never reach the client.**
- AuthN/AuthZ: BetterAuth sessions + JWT bearer; `verifyToken` (401) + role/`isVerified` middlewares (403); identity always from token.
- Input trust boundaries: server recalculates money; validates quantity/dates/ownership; sanitises registration role; checks `val_id` + amount/`tran_id` server-side; atomic stock update (no read-modify-write race).
- CORS allowlist = prod client origin (+localhost dev); BetterAuth `trustedOrigins` likewise; credentials handling deliberate (cookies/JWT) — decide cookie-vs-bearer interplay in `docs/04-architecture/AUTHENTICATION.md`.
- No sensitive data in repo: `.env` git-ignored (server `.gitignore` already covers `.env`; client `.gitignore` covers `.env*`). ⚠ Client `.gitignore` ignores `.env*` entirely — ensure `.env.local.example` handling is planned so examiners can configure without secrets.
- Threat modelling to be documented in `docs/06-security/THREAT-MODEL.md` during design phase.

---

## 16. Testing Requirements

Assignment implies (does not prescribe a test framework) a manual/verification matrix; formalised in `docs/08-testing/TEST-PLAN.md` later. Minimum coverage inferred from brief traps:

- **Auth:** register validation errors, duplicate email, Google login, role sanitisation (`admin` attempt ⇒ `user`), unverified-operator banner + Add-Batch block, wrong-role dashboard access, reload private route while logged in (must stay).
- **Ordering:** qty below min / fractional / above stock rejected (client + server); live total correct; operator/admin cannot order; sold-out/closed/past-harvest disabled with reason.
- **Payments:** sandbox success (order confirmed, stock decremented, VALID payment row), fail, cancel; amount-mismatch rejection; **oversell race** (two buyers, last kg ⇒ second = cancelled/refund-pending, stock never <0); batch cancel ⇒ paid orders refund-pending.
- **Fulfilment:** dispatch/deliver cascades; illegal transitions rejected (e.g. `open→delivered`, editing dispatched batch, deleting batch with confirmed orders, deleting in-use crop).
- **Admin/stats:** aggregation figures spot-checked against raw collections; chart data correct; verify/unverify operator effect.
- **Discovery (Challenge 1+3):** search/filter/sort/pagination server-side; URL params survive reload; filter change resets to page 1; page size 9; totals correct.
- **AI:** grounded answer using live batch data; loading state; friendly error on quota/failure; key absent from client bundle/network calls to Google.
- **Deployment smoke:** every route reloads without error; no CORS/404/504; callbacks hit prod URLs; test accounts + seed data present on live site.

---

## 17. Deployment Requirements

- **Zero-mark traps:** broken deployment, CORS/404/504 errors, reload errors, logged-in→Login bounce, localhost SSLCommerz URLs ⇒ **0**.
- Client deployed (Vercel per brief's live URL); server deployed at a public HTTPS origin reachable by SSLCommerz POST callbacks — host **undecided** (Vercel serverless vs Render/Railway/etc. — callback reliability is the deciding factor; see §19 Q3).
- Production domain registered in: server CORS allowed origins, BetterAuth `trustedOrigins`, SSLCommerz success/fail/cancel URLs.
- Env vars set in hosting dashboards mirroring local `.env`/`.env.local` (names documented, values secret).
- Server production runtime must actually work with chosen build (`tsconfig noEmit` issue in §2.2 must be fixed in implementation phase).
- Live site seeded: ≥8 crops, ≥2 verified operators, ≥10 batches (some sold out/dispatched/delivered), a few paid orders; test accounts functional.

---

## 18. Submission & Evaluation Requirements

- **Marks:** 60 total = Main 50 + Challenge 10 (all 4 challenges required for the 10).
- **Git history:** ≥**20 meaningful commits (client)** + ≥**12 meaningful commits (server)**, descriptive messages.
- **README (both repos):** project name, purpose, live URL, **admin credentials** (+ operator & user test accounts per "What to Submit"), key features (incl. AI description), **all npm packages used**.
- **Submission fields:** Admin email/password; verified-operator email/password; user email/password; live site link; GitHub repo (server); GitHub repo (client). All test accounts must work on the live site.
- **Originality rule:** similarity to module/conceptual/other assignment projects ⇒ 0 and possible loss of rewards.
- **Environment rule:** frontend keys via `.env.local`; MongoDB/BetterAuth/JWT/SSLCommerz/Gemini via server `.env`; Gemini key server-only.

---

## 19. Mandatory vs Optional vs Challenge — Summary

### 19.1 Mandatory (Main Part — 50 marks, all required)

Everything in §5–§15 except Challenges (§19.2) and Optionals (§19.3), notably: layouts/navbar/footer, all listed public + dashboard pages, BetterAuth + registration/verification rules, pre-order flow, SSLCommerz integration, ≥1 Gemini AI feature, modular server pattern, 5-collection data design, aggregation dashboards, loading/404/toasts/empty-states/confirmations, seed data, responsive + consistent UI, docs/README/env rules, ≥20/≥12 commits, working deployment.

### 19.2 Challenge Part — 10 marks (all 4 required)

| # | Challenge | Core implementation |
|---|---|---|
| 1 | Server-side search/filter/sort on `/batches` | URL search params (`search`, `category`, `district`, `sort`) → `GET /api/batches?…` → Mongo query in batch service (no client `.filter()`) |
| 2 | Token verification + role middlewares | Client sends JWT (`Authorization: Bearer`) after login; server `verifyToken` (401) + `verifyUser`/`verifyOperator`/`verifyAdmin` (403), operator writes also require `isVerified`; scope data by token email |
| 3 | Server-side pagination | `page`/`limit=9`, skip/limit + `countDocuments`, `{batches,total,page,totalPages}`; Previous/Next + page numbers; reset to page 1 on filter change |
| 4 | No overselling | Single atomic conditional `$inc` decrement at payment-validation time; loser ⇒ `cancelled`/`refund_pending` + message; stock never negative |

### 19.3 Optional (no marks — differentiation only, pick any subset)

Rating & reviews (post-delivery stars + farm average on cards) · second AI feature / AI banner image · PDF invoice download for paid orders · Bangla/English toggle · dark/light mode.

---

## 20. Technical Constraints

1. **Stack lock-in:** Next.js App Router, TypeScript, Tailwind, Motion, separate Express backend, MongoDB, BetterAuth, JWT role auth, SSLCommerz sandbox, Gemini — no substituting mandatory technologies. *(Owner exception: native driver in place of Mongoose — §3.2.)*
2. **Exactly 5 application collections** (§8); BetterAuth's auxiliary collections excluded from the count.
3. **Modular pattern** with per-feature route/controller/service/(model-equivalent) separation.
4. **Separations:** Gemini key server-only; payment trust server-side; callbacks to deployed server origin.
5. **Installed-version realities (discovered):** Next **16.5.2** (async page props; new conventions — read bundled docs), Express **5.3** (changed wildcard/error semantics vs v4 tutorials), React 19, Tailwind v4 (CSS-first config), `mongodb ^7` driver.
6. **Evaluation constraints:** commit counts, README completeness, env hygiene, live deployment correctness, originality.

---

## 21. Potential Technical Challenges

1. **BetterAuth-on-Express + JWT interplay (Challenge 2):** sessions (cookies) vs bearer JWTs — token issuance/verification (JWT plugin/JWKS), expiry, and keeping the *client* guard from bouncing logged-in users to `/login` on reload in Next 16. Highest-risk integration.
2. **SSLCommerz callback correctness:** form-encoded POSTs (needs `urlencoded` parsing), validation-API round-trip, amount/`tran_id` matching, redirecting browser (not just API response) from server callbacks to client pages, sandbox quirks, prod-domain URLs.
3. **Oversell race (Challenge 4):** two concurrent VALID payments for the last kg — only the atomic conditional update is safe; ordering of payment-record vs stock-update vs order-status writes must be failure-safe.
4. **State-machine cascades:** batch status changes must bulk-update that batch's orders atomically-enough; partial failure mid-cascade leaves inconsistency (consider transaction/session support — native driver supports multi-doc transactions on replica sets; Atlas default is a replica set).
5. **Native-driver discipline (owner choice):** manual validation, `ObjectId` handling, index management, and query typing without Mongoose ergonomics; aggregation `$lookup` vs snapshot-field trade-offs.
6. **Next 16 / Express 5 API drift:** module-57/59/60/61/62 patterns taught against older versions may need adaptation (async `params`/`searchParams`, middleware conventions, Express 5 error handling).
7. **Deployment:** server host must accept external POST callbacks 24/7, hold env secrets, and not break CORS/cookies cross-origin (client Vercel ↔ server host different domains ⇒ cookie SameSite/Secure + CORS credentials care). Server build currently broken (`noEmit` vs `dist/server.js`).
8. **Gemini free-tier limits** (429s) — graceful UX + prompt/data sizing; key leakage prevention.
9. **Seed-data realism:** BetterAuth-hashed users can't be inserted as plain docs naively — seed via auth API or replicate hashing; orders/payments must be internally consistent (tranIds, amounts, `availableKg` arithmetic) across all statuses.
10. **District data:** canonical 64-district list needed identically on client dropdowns and server validation.

---

## 22. Conflicts & Ambiguities

| # | Conflict / ambiguity | Resolution path |
|---|---|---|
| C1 | **Mongoose (assignment) vs native driver (owner decision)** | Owner decision recorded (§3.2). Flag: possible mark deduction — confirm with instructor; document in ADR-002 + README. |
| C2 | API prefix: brief examples `/api/...` vs skeleton `/api/v1` (`KrishiHaat-Server/src/app.ts`) | Decide in API-SPEC phase; keep one prefix everywhere (client, SSLCommerz init, docs). |
| C3 | "Public" endpoints in Challenge-2 table include `GET /api/batches` — but `/batches` page shows only `open` batches; admin/operator lists are separate protected endpoints. Ensure public query cannot leak non-open batches or other operators' data. | Service-layer scoping per caller role; test. |
| C4 | BetterAuth session cookies **and** JWT bearer (Challenge 2) — which authenticates what? Client guards need session; APIs need JWT. | Design in AUTHENTICATION.md: cookie session for UI + JWT (BetterAuth JWT plugin) fetched client-side for API calls; define refresh/expiry behaviour. |
| C5 | AI placement "navbar **or** dashboard" + navbar item "(if your AI feature has a page)" | Decide: dedicated `/ai-assistant` page + navbar link (recommended) satisfies both readings. |
| C6 | Batch `status` has no explicit "sold out" value — sold-out is derived (`availableKg=0` on an `open` batch) | Render badge client-side; keep enum as-is. |
| C7 | `orders.status` includes `pending`/`failed` (payment-stage) **and** fulfilment statuses — transitions between them defined only narratively | Crystallise in ORDER-LIFECYCLE.md (pending→confirmed→dispatched→delivered; pending→failed; confirmed→cancelled on batch cancel/oversell). |
| C8 | Profile photo: "ImgBB **or any image host**" — upload path (client direct vs server proxy) affects key exposure | Client-direct with public ImgBB key in `.env.local` is acceptable; document. |
| C9 | Extra empty `modules/dashboard` dir exists on disk but brief's module list has no dashboard module | Fold stats into `user`/`batch` services or keep dashboard module for `/stats` endpoints — decide in ARCHITECTURE.md. |
| C10 | Brief says server "TypeScript (if you have enough knowledge) / JavaScript" but also mandates Mongoose models per module — owner chose TS + native driver | Consistent once C1 confirmed. |
| C11 | Next 16.5.2 + React Compiler experiment enabled in `next.config.ts` — possible interaction with client libraries (Motion/Recharts/BetterAuth react) | Verify during implementation; disable compiler flag if incompatibilities appear. |
| C12 | Payment success page needs order details, but callback lands on **server** then redirects — details must survive via query (`tranId`) lookup scoped to buyer | Define redirect contract in PAYMENT-FLOW.md. |

---

## 23. Missing Information & Open Questions

1. **Mongoose-vs-native-driver marking risk:** will the examiner accept native driver with equivalent per-module collection layer? (Instructor confirmation recommended *before* implementation.)
2. **Full assignment text:** `docs/reference/assignment-10.md` is currently a stub; brief was supplied via task prompt. Paste/store the verbatim brief + explanation-video notes there for traceability.
3. **Server hosting target:** Render / Railway / Fly / VPS / Vercel? Who owns accounts; is `krishihaat.vercel.app` already created under the candidate's Vercel account?
4. **MongoDB Atlas:** cluster exists? Connection string, DB name, network access (0.0.0.0/0 needed if server host is dynamic-IP)?
5. **SSLCommerz sandbox credentials:** store ID + password issued? Test cards/bKash numbers available?
6. **Gemini API key:** issued? Model choice (e.g. flash-class free tier) and rate-limit expectations?
7. **Google OAuth:** client ID/secret for BetterAuth Google provider + authorised redirect URI (server origin) — needed for Google login.
8. **ImgBB API key:** available, or alternative image host preferred?
9. **Admin account creation:** how is the first `admin` provisioned (seed script / direct DB role update) since registration cannot create admins? Who sets its credentials?
10. **UI kit choice:** HeroUI vs DaisyUI vs shadcn/ui — pick one (affects component plan); any palette/font preferences or brand constraints?
11. **AI feature pick:** chatbot (recommended) vs description-writer vs tips vs price-suggestion?
12. **64-district canonical list:** source/spelling standard (English names as commonly used) — one shared list for client+server.
13. **GitHub:** two repos to create (client/server) under candidate account; server repo must be `git init`-ed locally first (currently not a repo).
14. **Commit strategy:** confirm feature-branch/sequential commit cadence to hit 20 client / 12 server *meaningful* commits without squashing history away.

---

## 24. Requirement Checklist (all assignment requirements)

### Main Part — Layout, pages & auth
- [ ] Sticky responsive Navbar: logo, public links, Login/Register (logged-out), avatar dropdown with name + role badge + role-correct Dashboard + Logout (logged-in), active-route highlight, mobile hamburger
- [ ] Footer: logo/tagline, quick links, categories, contact, copyright year, X logo social links
- [ ] Public layout (Navbar+Footer) vs Dashboard layout (sidebar+topbar) separation
- [ ] Home: Hero + 2 CTAs, Motion animation, 6 latest open batches (equal cards), How-It-Works 4 steps, Extra Section 2 (original, themed)
- [ ] `/batches`: open batches grid 3/2/1, Sold Out badge + disabled order, empty state
- [ ] `/batches/[id]`: full details + stock display (+progress bar), operator summary, 404 for missing batch
- [ ] `/about` page; custom `not-found.tsx` (farm-themed + Back to Home)
- [ ] BetterAuth (Mongo adapter) + `additionalFields` (`role,phone,district,address,farmName,isVerified`; defaults `user`/`false`)
- [ ] Register: all fields, 64-district dropdown, Operator⇒farmName required, password rules + inline errors, role sanitisation, toasts, dashboard redirect
- [ ] Login: validation + error toast, Google login (role `user`), return-to redirect else own dashboard
- [ ] Logged-in bounce from `/login`/`/register` → dashboard; wrong-role → own dashboard/Forbidden; logged-out → `/login`
- [ ] Unverified-operator banner + Add-Batch blocked until verified

### Main Part — Pre-order, payment, dashboards
- [ ] Pre-order gating (logged-out/operator/admin/sold-out/closed/expired states with reasons)
- [ ] Order form (read-only name/email, phone, district, address, kg) + live price summary
- [ ] Quantity validation client **and** server (whole, ≥min, ≤available)
- [ ] Dashboard layout: collapsible sidebar (role-based menu), topbar (photo/name/role), Home link
- [ ] User dashboard: `/dashboard/user` stats (4 cards), `/orders` table+filter+badges, `/payments` history
- [ ] Operator dashboard: overview aggregation stats (4 cards), `add-batch` (verified-only validated form), `my-batches` (edit/delete/status rules + modals), `my-batches/[id]` buyer list + summary
- [ ] Admin dashboard: overview aggregation stats (4 cards incl. pending-operator count) + 1 chart, `crops` full CRUD (+delete guard), `users` (role filter, verify/unverify), `batches` read-only + filter, `transactions` + total valid revenue
- [ ] `/dashboard/profile`: editable fields (+farmName for operators), read-only email/role, navbar sync without re-login
- [ ] SSLCommerz: server-side init (prod callback URLs), Validation-API check (val_id/amount/tran_id), order→confirmed/paid + VALID payment + stock decrement; fail/cancel paths; 3 client result pages; never trust client amount
- [ ] Batch status machine + order cascades (dispatch/deliver/cancel→refund-pending); illegal transitions rejected
- [ ] Business rules BR-01…BR-14 (§7) enforced server-side
- [ ] Aggregation-based Operator/Admin stats (`$match/$group/$sum`)

### Main Part — AI, UX, data, submission
- [ ] ≥1 Gemini feature: server-only key, `modules/ai`, system instruction, DB-grounded prompts, loading + friendly-error UI, navbar/dashboard reachable, README-documented
- [ ] Loading states/skeletons; toasts everywhere (no alerts); empty states; confirmation modals
- [ ] Seed data live: ≥8 crops, ≥2 verified operators (+1 pending useful), ≥10 batches (open/sold-out/dispatched/delivered), paid orders in consistent states
- [ ] Exactly 5 collections with §8.1 fields/defaults/enums/uniques; relationships per §8.2
- [ ] Modular server (route/controller/service/model-equivalent per feature) — native-driver adaptation per §3.2/§8.3
- [ ] Responsive + consistent UI (logo, headings, buttons, badges, card sizes); Motion on banner + cards; new X logo
- [ ] Env hygiene: client `.env.local`, server `.env` (Mongo, BetterAuth, JWT, SSLCommerz, Gemini server-only)
- [ ] ≥20 meaningful client commits + ≥12 meaningful server commits; server repo initialised
- [ ] README(s): name, purpose, live URL, admin + operator + user credentials, key features incl. AI, npm packages used
- [ ] Deployment: prod search/filter/pagination endpoints; server CORS + BetterAuth trustedOrigins include prod client; SSLCommerz URLs = prod server; no reload errors; no logged-in→Login bounce; no CORS/404/504

### Challenge Part — 10 marks (all four)
- [ ] C1: `/batches` server-side search (title/crop) + category/district filters + price/date sort, URL-persisted, Mongo-backed
- [ ] C2: JWT bearer on protected calls; `verifyToken` (401) + `verifyUser`/`verifyOperator`/`verifyAdmin` (403, +`isVerified`); token-email scoping; endpoint/middleware table §9
- [ ] C3: Server pagination 9/page (`page`/`limit` → `{batches,total,page,totalPages}`), Prev/Next + numbers, reset to page 1 on filter/sort/search change
- [ ] C4: Atomic conditional stock decrement; oversell loser ⇒ `cancelled`/`refund_pending` with buyer message; `availableKg` never negative; no read-modify-write

### Optional (no marks — only if time after all above)
- [ ] Rating & reviews post-delivery (+ farm average rating on cards)
- [ ] Second AI feature / AI-generated batch banner
- [ ] PDF invoice download for paid orders
- [ ] Bangla/English toggle · Dark/light mode

---

*Verification note: this analysis was cross-checked against the Assignment-10 brief (marks split, 5-collection design, batch/order state machines, Challenge 1–4 mechanics, middleware table, deployment traps, submission fields) and against the on-disk workspace state in §2. The single intentional deviation from the brief — native MongoDB driver instead of Mongoose (§3.2, C1) — is the project owner's instruction and is flagged for instructor confirmation (§23 Q1).*
