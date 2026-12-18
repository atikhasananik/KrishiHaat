# Folder Structure — KrishiHaat (Proposed)

| Field | Value |
|---|---|
| Status | Proposed structure for build phase. Existing scaffolds (`krishihaat/`, `KrishiHaat-Server/`) are extended, not replaced. Nothing here has been created by this task. |
| ⚠️ Mongoose note | Per ARCHITECTURE.md conflict box: `*.model.ts` files are Mongoose models in this design. If the native-driver decision stands, each `models/` folder becomes a collection-accessor module — **paths above it do not change**. |

## 1. Repository Layout (unchanged top level)

```
KrishiHaat/
├── krishihaat/            # Client (Next.js) — existing scaffold, extended
├── KrishiHaat-Server/     # Server (Express) — existing scaffold, extended
├── docs/                  # Discovery / requirements / architecture / testing
├── .gitignore             # Workspace-wide (node_modules, .env*, dist, .next…)
├── AGENTS.md / README.md  # Root stubs
```

Client and server stay **separate deployables with separate `package.json`** (assignment). Shared constants (district list, enums) are duplicated deliberately — one JSON/TS file per side, kept identical by review — rather than introducing a shared package (avoid unnecessary abstraction).

## 2. Client — `krishihaat/src/`

```
src/
├── app/
│   ├── layout.tsx                # Root: fonts, providers (auth/query/toast), globals.css
│   ├── globals.css               # Tailwind v4 import + @theme tokens (colours, fonts)
│   ├── loading.tsx               # Root skeleton (F-03)
│   ├── not-found.tsx             # Farm-themed 404 + Back to Home
│   ├── page.tsx                  # Home: hero, 6 latest open batches, How-It-Works, extra section
│   ├── (public)/
│   │   ├── layout.tsx            # Navbar + Footer shell for public pages
│   │   ├── batches/
│   │   │   ├── page.tsx          # /batches — server searchParams (search/category/district/sort/page)
│   │   │   ├── loading.tsx
│   │   │   └── [id]/
│   │   │       ├── page.tsx      # Batch details + pre-order gate/form mount
│   │   │       └── not-found.tsx # (or rely on root not-found)
│   │   ├── about/page.tsx
│   │   └── ai-assistant/page.tsx # AI chat (Client Component island)  [also nav-linked]
│   ├── (auth)/
│   │   ├── layout.tsx            # Auth-only layout (no Navbar/Footer)
│   │   ├── login/page.tsx
│   │   └── register/page.tsx    # Split-screen per owner direction (branding panel + form panel)
│   ├── payment/
│   │   ├── success/page.tsx      # Reads ?tranId=, shows order details
│   │   ├── fail/page.tsx
│   │   └── cancel/page.tsx
│   └── dashboard/
│       ├── layout.tsx            # DashboardLayout: sidebar (role menu) + topbar
│       ├── profile/page.tsx      # All roles
│       ├── user/
│       │   ├── page.tsx          # Overview stats
│       │   ├── orders/page.tsx   # + status filter
│       │   └── payments/page.tsx
│       ├── operator/
│       │   ├── page.tsx          # Overview + unverified banner
│       │   ├── add-batch/page.tsx
│       │   ├── my-batches/
│       │   │   ├── page.tsx
│       │   │   └── [id]/page.tsx # Buyer list
│       │   └── loading.tsx       # (shared skeleton)
│       └── admin/
│           ├── page.tsx          # Overview + chart
│           ├── crops/page.tsx
│           ├── users/page.tsx
│           ├── batches/page.tsx
│           └── transactions/page.tsx
├── components/
│   ├── layout/                   # navbar/ (Navbar, Desktop/MobileNavigation, NavbarActions, NavbarLogo, UserMenu, nav-links) + footer/ (Footer, FooterBrand, FooterNavigation, FooterSocialLinks, BackToTopButton, footer-links, social-links, SocialIcons) + dashboard components (DashboardSidebar, Topbar, AvatarDropdown)
│   ├── batches/                  # BatchCard (equal-height), BatchGrid, StockProgress, StatusBadge
│   ├── forms/                    # OrderForm (live total), BatchForm, CropForm, inputs/selects, RegisterForm, LoginForm
│   ├── auth/                    # AuthBrandPanel, AuthSplitLayout, GoogleLoginButton (login/register branding + shell)
│   ├── dashboard/                # StatCard, DataTable helpers, ConfirmModal, EmptyState, ChartCard
│   └── ui/                       # Button variants, badges, skeleton, toasts mount (thin wrappers)
├── lib/
│   ├── auth/
│   │   ├── auth-client.ts        # createAuthClient (basePath /api/v1/auth) + inferAdditionalFields
│   │   └── auth-utils.ts         # role mapping, safe returnTo
│   ├── api.ts                    # Facade: the single `@/lib/api` entry (re-exports ./api/*)
│   ├── api/                      # client.ts (base URL, Bearer, envelope, 401 handling) + domain modules (crops/batches/users/stats/orders/payments) + server.ts (RSC-only public catalog fetch)
│   ├── districts.ts              # Canonical 64-district list (mirror server copy)
│   └── constants.ts              # Enums (categories, statuses), badge colour map
├── hooks/                        # useSessionUser (role-aware), useToken (fetch/refresh JWT), useDebounce (search)
└── providers/                    # AuthProvider (session context), QueryProvider (if TanStack adopted), Toaster
```

### Directory responsibilities (client)

| Path | Owns | Never do |
|---|---|---|
| `app/(public)/` | Public pages + their `loading.tsx`; searchParams-driven `/batches` (F-02) | Dashboard shells |
| `app/(auth)/` | Auth pages (`/login`, `/register`) + their `loading.tsx`; no Navbar/Footer | Public marketing pages |
| `app/dashboard/` | Role layouts/pages; route segments mirror the assignment route table 1:1 | Business rules (display only) |
| `components/layout/navbar/` | Navbar (avatar dropdown, active-route highlight, hamburger), `nav-links.ts` data | Fetching protected data without token |
| `components/auth/` | AuthBrandPanel, AuthSplitLayout, GoogleLoginButton, AuthNav (session bridge), ProtectedRoute (UX guard) | Fetching protected data without token |
| `components/layout/footer/` | Footer (brand, link columns, social row, back-to-top) | Fetching protected data without token |
| `components/batches/` | The single BatchCard used by Home + `/batches` (uniform size, Sold Out state) | Per-page card forks |
| `lib/api.ts` + `lib/api/` | **Only** place that knows API base URL + envelope + Bearer injection (`client.ts` core; domain modules per resource; `lib/api.ts` facade keeps the single `@/lib/api` import; `server.ts` is RSC-only public fetching and never imported by client components) | Scattering `fetch(API…)` across pages |
| `lib/auth/` | BetterAuth client (`auth-client.ts`) + role/redirect helpers | Storing server secrets |
| `hooks/useToken.ts` | Get JWT via `authClient.token()`, cache in memory, refetch on 401-once | `localStorage` long-lived JWT **[Recommendation]** |

Route protection (UX layer): dashboard layout + per-role segment checks redirect logged-out → `/login` (with return-to), wrong-role → own dashboard/Forbidden. These guards **wait for session resolution** (no bounce on reload, F-05) and are never the security boundary — API-SPEC middlewares are.

## 3. Server — `KrishiHaat-Server/src/`

```
src/
├── server.ts                     # dotenv, DB connect, listen(PORT) — entry (exists, extended)
├── app.ts                        # Express app: CORS allowlist, helmet, parsers, mount routers, 404 + error handler LAST
├── config/
│   ├── env.ts                    # Typed env loading/validation (fail-fast on missing prod secrets) [Recommendation]
│   ├── db.ts                     # Mongoose connect (or native MongoClient per conflict box) + BetterAuth Db handle
│   ├── better-auth.ts            # (re-export/shim if auth module owns instance — pick ONE home, see below)
│   ├── sslcommerz.ts             # store id/passwd, sandbox/live base URLs from env
│   └── gemini.ts                 # GoogleGenAI client factory (env key, server-only)
├── middlewares/
│   ├── verify-token.ts           # JWKS verify → req.user {email, id, role-claim} or 401
│   ├── verify-role.ts            # verifyUser / verifyOperator(+isVerified) / verifyAdmin factories → 403
│   ├── error-handler.ts          # 4-arg central handler (F-23), envelope shaping
│   └── validate.ts               # Runs a module validator; 400 with field errors
├── routes/
│   └── index.ts                  # Mounts module routers under /api (exists, extended)
├── modules/
│   ├── auth/
│   │   ├── auth.ts               # betterAuth({...}) — adapter, additionalFields, hooks, jwt(), google
│   │   ├── auth.route.ts         # Mounts auth.handler at /api/v1/auth/*
│   │   └── auth.service.ts       # (only if needed: e.g. token helpers) — keep thin
│   ├── crop/
│   │   ├── crop.model.ts         # Mongoose schema/model (unique name, category enum, isActive)
│   │   ├── crop.validators.ts    # create/update payload rules
│   │   ├── crop.service.ts       # CRUD, activate/deactivate, delete-guard (batch existence check)
│   │   ├── crop.controller.ts    # HTTP adapter → service
│   │   └── crop.route.ts         # public GET list; admin POST/PATCH/DELETE (mounted in routes/index)
│   ├── batch/
│   │   ├── batch.model.ts        # snapshots, status enum, indexes (§DATABASE)
│   │   ├── batch.validators.ts   # create/edit/status payloads
│   │   ├── batch.service.ts      # CRUD rules, state machine + cascades, public search/paginate, operator stats agg
│   │   ├── batch.controller.ts
│   │   └── batch.route.ts
│   ├── order/
│   │   ├── order.model.ts        # snapshots, statuses, unique tranId
│   │   ├── order.validators.ts   # qty/phone/district/address rules
│   │   ├── order.service.ts      # create (server total), my-orders, initiate payment via payment service
│   │   ├── order.controller.ts
│   │   └── order.route.ts
│   ├── payment/
│   │   ├── payment.model.ts      # VALID/FAILED/CANCELLED records, valId, cardType
│   │   ├── payment.validators.ts # callback payload tolerance (form fields)
│   │   ├── sslcommerz.service.ts # init session, validation-API call, URL builders (env-driven)
│   │   ├── payment.service.ts    # confirm/fail logic: record + atomic decrement + order transition (idempotent)
│   │   ├── payment.controller.ts # init result, success/fail/cancel handlers (302s), ipn handler (200 JSON)
│   │   └── payment.route.ts
│   ├── user/
│   │   ├── user.model.ts         # Subset schema over BetterAuth `users` collection (read/update profile, verify flags) — see §4 note
│   │   ├── user.validators.ts    # profile payload; verify payload
│   │   ├── user.service.ts       # profile update, admin user list/filter, verify/unverify, admin stats + chart aggregations
│   │   ├── user.controller.ts
│   │   └── user.route.ts         # /users/me…, /admin/users…, /admin/stats, /admin/revenue-chart
│   └── ai/
│       ├── ai.validators.ts      # chat payload (message bounds)
│       ├── ai.service.ts         # Gemini call, grounding query, system instruction, error mapping (429→friendly)
│       ├── ai.controller.ts
│       └── ai.route.ts           # POST /api/v1/ai/chat (verifyUser)
├── utils/
│   ├── tran-id.ts                # Unique tranId generator (≤30 chars, F-32)
│   ├── money.ts                  # BDT rounding/total helpers (server-only money math)
│   └── districts.ts              # Canonical 64-district list (mirror client copy)
└── seed.ts                       # Dev/prod seed: crops, accounts* , batches, orders, payments (see DATABASE doc)
```

*The scaffold's empty `src/modules/dashboard/` is **not used**: stats endpoints live in their owning domain services (`batch.service` operator stats; `user.service` admin stats/chart) to avoid a cross-domain god-module. Remove the empty dir at build time or leave empty — do not mount routes from it. `src/config/` and `src/utils/` already exist empty in the scaffold and are used as above; `src/middlewares/` likewise.*

### Directory responsibilities (server)

| Path | Owns | Never do |
|---|---|---|
| `*.route.ts` | URL → middleware chain → controller mapping only | Business logic, DB calls |
| `*.controller.ts` | Parse/validate input (via validators), call service, shape envelope/status | Direct model access |
| `*.service.ts` | **All** business rules (BR-001…034), transactions, aggregations, cross-module calls via other services | HTTP concepts (`req`/`res`) |
| `*.model.ts` | Schema, defaults, enums, indexes for one collection | Query business logic beyond model statics |
| `*.validators.ts` | Payload contracts (types, ranges, enums, required) — shared by controller + tests | Persistence |
| `middlewares/` | Authentication/authorisation/validation/error pipeline (§7 matrix) | Domain logic |
| `config/` | Env + external client construction (DB, SSLCommerz, Gemini) | Business rules |
| `utils/` | Pure helpers (tranId, money, districts) — no I/O | State |

### 4. Note on the `users` collection & models

BetterAuth owns `users` (+session/account/verification/jwks) through its Mongo adapter. KrishiHaat's `user.model.ts` is a **partial Mongoose schema over the same collection** (name/email/image/role/phone/district/address/farmName/isVerified) used for admin/profile reads+writes. Rules: admin verification and profile writes go through `user.service` only; never create users outside BetterAuth signup (password hashing/session integrity, F-16/F-18). If the native-driver decision wins, this becomes a typed collection handle — same boundary.

## 5. Cross-Cutting Files

| File | Purpose |
|---|---|
| `krishihaat/.env.local` / `KrishiHaat-Server/.env` | Client public config (API URL, BetterAuth URL, ImgBB key) / server secrets (Mongo, BetterAuth, JWT keys if any, SSLCommerz, Gemini). `.env*.example` files document names without values. |
| `docs/04-architecture/API-SPEC.md` | Endpoint contracts (this design set) — keep in sync with `routes/index.ts` mounts. |
| `docs/03-research/*` | Evidence base for every framework choice above (F-numbers). |

*Next: `API-SPEC.md`.*
