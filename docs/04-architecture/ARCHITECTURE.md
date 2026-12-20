# System Architecture — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.1 — architecture updated for the owner-approved reviews module (ADR-015) |
| Inputs | Assignment-10 brief; `PRD.md`, `BRD.md`, `SRS.md`, `ACCEPTANCE-CRITERIA.md`, `TECHNICAL-RESEARCH.md` (findings F-01…F-43) |
| Companion docs | `FOLDER-STRUCTURE.md` · `API-SPEC.md` · `AUTHENTICATION.md` · `AUTHORIZATION.md` · `DATABASE.md` (scaffold stub — data-design detail still to be written; normative fields live in ASSIGNMENT-ANALYSIS §8 / SRS §8) |

> ⚠️ **Decision conflict (read first) — Mongoose vs native driver.** This task's mandatory stack lists **Mongoose**, and the design below follows it (`models/` per module). Your earlier project instruction chose the **native MongoDB driver instead** (recorded in ASSIGNMENT-ANALYSIS §3.2, SRS FR-065, OD-4). The architecture isolates all persistence behind each module's `models/` layer, so switching later means replacing that layer (Mongoose models → native collection accessors + hand-written validation per TECHNICAL-RESEARCH F-31) with **zero changes** to routes/controllers/services/middleware above it. Owner must confirm one direction before build (ADR-002). Do not implement both.

---

## 1. System Overview

KrishiHaat is a **two-application system** (no microservices):

- **Client** — Next.js 16 App Router + TypeScript + Tailwind v4 + Motion, organised feature-first. Renders public pages and three role dashboards; talks to the server over HTTPS/REST; never holds server secrets (Gemini/Stripe/JWT signing keys).
- **Server** — separate Express 5 + TypeScript application, feature-modular (crop, batch, order, payment, review, user, ai, auth). Owns *all* business rules, authorisation, payment orchestration, review eligibility, and AI calls. BetterAuth (MongoDB adapter + JWT plugin) is hosted **inside this server**.
- **Data** — one MongoDB database (Atlas), five core application collections (`users, crops, batches, orders, payments`) plus the owner-approved `ai_conversations` (ADR-007) and `reviews` (ADR-015) exceptions; BetterAuth-owned auth collections (`session, account, verification, jwks`) are infrastructure.
- **External** — Stripe Checkout (sole payment provider; signature-verified webhooks, ADR-010), Google OAuth (BetterAuth; ADR-012), Google Gemini (server-side only), ImgBB-class image host.

```mermaid
flowchart LR
    subgraph Client["Next.js client (Vercel)"]
        PUB[Public pages<br/>Home · Batches · Details · About]
        AUTHUI[Login / Register]
        DASH[Dashboards<br/>User · Operator · Admin]
        AIPG[AI Assistant page]
    end
    subgraph Server["Express server (public HTTPS)"]
        BA[BetterAuth<br/>sessions + JWT plugin]
        MW[verifyToken → verifyUser/Operator/Admin]
        MOD[Modules<br/>crop · batch · order · payment · user · ai]
        WH[Stripe webhook<br/>signature verified]
    end
    DB[(MongoDB Atlas<br/>5 core + 2 approved app collections)]
    STRIPE[Stripe Checkout]
    GM[Google Gemini]
    IMG[ImgBB]
    PUB -->|REST JSON<br/>public GETs| MOD
    AUTHUI -->|BetterAuth client<br/>credentials included| BA
    DASH -->|REST + Bearer JWT| MW
    AIPG -->|POST /api/v1/ai/chat + JWT| MW
    MW --> MOD
    BA --> DB
    MOD --> DB
    WH --> MOD
    MOD -->|create hosted session| STRIPE
    STRIPE -->|browser redirect +<br/>signed webhook| WH
    MOD -->|server-only calls| GM
    DASH -.->|image URLs only| IMG
    PUB -.-> IMG
```

## 2. Component Responsibilities

### 2.1 Client (Next.js)

| Component | Responsibility | Explicitly *not* responsible for |
|---|---|---|
| Public pages (Server Components) | Fetch public batch/crop data, render hero/cards/details; `loading.tsx`/`not-found.tsx` conventions (F-03) | Enforcing prices, stock, or permissions |
| Client Components (forms, navbar, dashboards, AI chat) | Input UX, live price summary, toasts, route-guard *redirects* (UX only), Motion animation | Authorisation decisions — server re-checks everything (F-40) |
| `lib/auth-client` | BetterAuth React client (session) + JWT client plugin; token fetch/refresh-on-401 | Holding long-lived JWTs in `localStorage` **[Recommendation: memory-scoped token, refetched from session]** |
| `lib/api` | Single fetch wrapper: base URL, Bearer injection, `{success,data|message}` envelope parsing, 401→re-login-with-return handling | Business calculations beyond display totals |

### 2.2 Server (Express modules)

| Module | Responsibility (owns) |
|---|---|
| `auth` | BetterAuth instance (Mongo adapter, email/password, JWT plugin), `additionalFields`, role-sanitising hooks; mounts `/api/v1/auth/*` handler. See `AUTHENTICATION.md`. |
| `middlewares` | `verifyToken` (JWKS), `verifyUser/Operator/Admin` (+`isVerified`), error handler, CORS, JSON and raw-webhook parsers. Security enforcement point (F-40). |
| `crop` | Crop CRUD + activate/deactivate + delete-guard (BR-029). |
| `batch` | Batch CRUD, status state machine + order cascades, buyer list, public search/filter/sort/paginate, operator stats aggregation. |
| `order` | Pre-order creation: quantity/total validation, snapshots, `tranId`, pending order; initiates payment via payment module. |
| `payment` | Stripe Checkout Session creation, signature-verified webhooks, payment records, atomic stock decrement orchestration. |
| `user` | Profile updates, admin user management + verify/unverify, admin stats/chart aggregations. (No separate `dashboard` module — stats live with the owning domain; the scaffold's empty `modules/dashboard/` is **not used**, see FOLDER-STRUCTURE.) |
| `ai` | Gemini client (server-only), system instruction, DB grounding queries, provider-error mapping. |
| `models` (per module) | Mongoose schemas/models for its collection (see conflict box). `users` has **no owning Mongoose model** — BetterAuth owns it; user module accesses it via a read/update schema bound to the same collection or the shared Mongoose connection's collection handle (single-writer rules in AUTHORIZATION §4). |

**Hard boundaries:** controllers = HTTP in/out only; services = business rules (BR-001…034) + transactions; models = persistence shape/indexes; validators = input contracts. No business logic in routes, none duplicated on the client beyond display math (live total) which the server always recomputes (BR-004).

## 3. Frontend ↔ Backend Communication

- **Protocol:** HTTPS REST/JSON. Base prefix **`/api/v1`** (owner decision 2026-12-17, API-SPEC §1 — matches the existing scaffold mount in `app.ts`; one prefix everywhere, BetterAuth included at `/api/v1/auth`).
- **Auth transports (two, by design):** (1) BetterAuth **cookie session** — UI state/guards only; (2) **Bearer JWT** (15-min, JWKS) — every protected API call (Challenge 2). See `AUTHENTICATION.md`.
- **Payments:** server creates Stripe Checkout Session → returns hosted URL → browser redirects to Stripe; signed raw-body webhook verifies and settles payment. Browser result redirects are informational only.
- **Images:** browser uploads directly to the image host with a public upload key (`NEXT_PUBLIC_…` in `.env.local`); only the resulting URL is sent to the API. No binary traffic through Express.
- **Errors:** single envelope `{ success, message, data? }` / `{ success:false, message, errors? }` with HTTP status (API-SPEC §2). Client maps 401→login (with return-to), 403→Forbidden/own-dashboard toast.

## 4. Authentication Flow

```mermaid
sequenceDiagram
    participant U as User browser
    participant C as Next.js client
    participant BA as BetterAuth (Express)
    participant DB as MongoDB
    U->>C: Register / Login (email/password)
    C->>BA: signUp / signIn (via auth client)
    BA->>DB: create user (hook: sanitise role, isVerified=false) + session
    BA-->>C: session cookie (session_token)
    C->>BA: authClient.token()
    BA-->>C: JWT (15 min, EdDSA, iss/aud=baseURL)
    Note over C: keep JWT in memory; token also refreshed on 401
    C->>BA: GET /api/v1/batches (public) — no token needed
    C->>BA: POST /api/v1/orders (Authorization: Bearer JWT)
    BA-->>C: 200 / 401 / 403 per middlewares
```

Full design (config, additionalFields, hooks, JWKS verification, expiry/refresh): `AUTHENTICATION.md`.

## 5. Authorization Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant VT as verifyToken
    participant VR as verifyUser/Operator/Admin
    participant S as Service
    participant DB as MongoDB
    C->>VT: Request + Bearer JWT
    VT->>VT: JWKS verify signature/iss/aud/exp
    alt invalid/missing
        VT-->>C: 401 Unauthorized
    else valid
        VT->>VR: req.user = {email, ...claims}
        VR->>DB: load user by email (role, isVerified)
        alt wrong role / unverified
            VR-->>C: 403 Forbidden
        else entitled
            VR->>S: next() with DB user
            S->>DB: query scoped by req.user.email / owner checks
            S-->>C: data (own-scope only)
        end
    end
```

Role/ownership rules, operator-verification lifecycle, admin privileges: `AUTHORIZATION.md`. Principle (F-40): deny by default, validated on **every** request server-side; client guards are UX only.

## 6. Payment Flow (Stripe Checkout)

```mermaid
sequenceDiagram
    participant B as Buyer browser
    participant API as Express (order+payment)
    participant ST as Stripe Checkout
    participant DB as MongoDB
    B->>API: POST /api/v1/orders {batchId, qtyKg, phone, district, address} + JWT
    API->>API: validate (open, dates, qty) → compute total → save order pending/unpaid + tranId
    API->>ST: create hosted session (server amount in integer paisa, BDT)
    ST-->>API: { Checkout URL, session id }
    API-->>B: { gatewayUrl }
    B->>ST: redirect to hosted Checkout, pays
    ST-->>B: redirect to client result page
    ST->>API: signed Checkout webhook (raw body)
    API->>API: verify signature, paid status, order, amount and currency
    alt signed session is paid and matches the order
        API->>DB: store VALID payment → atomic stock decrement → order confirmed/paid
        Note over API,DB: decrement null ⇒ order cancelled/refund_pending (oversell loser)
    else signed async failure or expiry
        API->>DB: FAILED/CANCELLED payment row; order failed; stock untouched
    else mismatched event
        API->>DB: flag for review; do not confirm or decrement stock
    end
```

Idempotency: webhook event IDs are persisted, payment/order/stock changes run in a MongoDB transaction, and the stock decrement is conditional. Browser redirects never confirm payment. Details: API-SPEC §8 and PAYMENT-FLOW.md.

## 7. AI Flow (Gemini, server-only)

```mermaid
sequenceDiagram
    participant U as Buyer/Operator
    participant C as AI page (client)
    participant API as Express modules/ai
    participant DB as MongoDB
    participant G as Gemini API
    U->>C: chat message
    C->>API: POST /api/v1/ai/chat {message, conversationId?} + JWT
    API->>API: verifyUser (middleware)
    API->>DB: grounding query (open batches / crops, trimmed)
    API->>G: interactions.create(system_instruction=KrishiHaat persona, input=question+context)
    alt provider OK
        G-->>API: output_text
        API-->>C: {reply}
    else 429 / timeout / provider error
        API-->>C: friendly error (no stack/key leakage)
    end
```

No Gemini key or direct browser→Google path exists (F-37). Rate-limit behaviour AC-062.

## 8. Deployment Architecture

```mermaid
flowchart TD
    subgraph Vercel["Client hosting (Vercel)"]
        NEXT[Next.js build<br/>krishihaat.vercel.app]
    end
    subgraph SRV["API hosting (public HTTPS, TBD: Render/Railway-class)"]
        EXPRESS[Express server<br/>build via tsconfig.build or tsx runtime]
    end
    ATLAS[(MongoDB Atlas<br/>replica set assumed — verify)]
    NEXT -->|same-origin /api/v1/* rewrite<br/>cookie + Bearer| EXPRESS
    EXPRESS --> ATLAS
    EXPRESS -->|create Checkout Session| STRIPE[Stripe Checkout]
    STRIPE -->|signed webhook| EXPRESS
    EXPRESS -->|GEMINI_API_KEY server env| GM[Gemini]
    GOOGLE[Google OAuth] -->|callback to client origin<br/>then rewrite| NEXT
    NEXT -->|API_PROXY_TARGET<br/>Express origin| EXPRESS
```

- **Environments:** each host dashboard carries env *names* mirrored from local `.env` files (NFR-021); production `BETTER_AUTH_SECRET`, `MONGODB_URI`, Stripe credentials, and provider secrets exist **only** on the server host.
- **Auth/API routing (ADR-014):** browser requests stay on the client origin and Next rewrites `/api/v1/*` to Express. `BETTER_AUTH_URL` and `CLIENT_URL` equal the frontend origin; `API_PROXY_TARGET` and server-only `API_ORIGIN` point to Express. BetterAuth state/session cookies remain host-only, Secure, HttpOnly, SameSite=Lax first-party cookies.
- **Build risk carried from scaffold:** server `start` must run emitted JS or `tsx` — `noEmit` conflict resolved via separate build config (F-10, AC-072).
- **No microservices, no queue:** single Express process, Mongo transactions optional (F-29). Scaling beyond demo scope is out of scope.

## 9. Security Enforcement Points (summary)

| Layer | Controls (owner doc) |
|---|---|
| Transport | HTTPS everywhere; Helmet headers; `x-powered-by` off; CORS allowlist (F-24) |
| AuthN | BetterAuth hashing/sessions; JWT plugin JWKS verification; generic login errors (F-39) |
| AuthZ | verifyToken→role/isVerified middlewares; ownership scoping; deny-by-default (F-40) |
| Input | Server validators per endpoint (API-SPEC); quantity/enum/date rules (SRS §12) |
| Money | Server-computed totals; signed Stripe webhook confirmation; atomic stock (ADR-010) |
| Secrets | Env-only; Gemini key server-only (F-37); `.env*` git-ignored |

*Next documents: `FOLDER-STRUCTURE.md` (trees + directory duties) → `API-SPEC.md` (endpoint contracts) → `AUTHENTICATION.md` / `AUTHORIZATION.md` (identity design).*
