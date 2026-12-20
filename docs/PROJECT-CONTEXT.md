# KrishiHaat — Project Context (for AI coding assistants & developers)

> **Read this first, every session.** It is the concise map of the whole project. Detail lives in the linked docs — follow links, don't guess. If this file and a linked doc disagree, the linked normative doc (PRD/SRS/ADR/API-SPEC) wins: flag the drift instead of silently picking one.
> **Status:** Application implementation is underway and core features are present in the client and sibling Express app. Treat linked implementation and ADRs as current; this document is a concise architecture map, not an implementation checklist.

## 1. Project Identity

- **Name:** KrishiHaat (Assignment-10, CAT-0008; 60 marks = Main 50 + Challenge 10).
- **Purpose:** Farm-to-home **harvest pre-order** platform for Bangladesh. Verified farmer groups (Operators) post an upcoming harvest batch (crop, district, harvest date, total kg, price/kg); city Buyers pre-order kg and **pay in full before harvest** through Stripe Checkout; produce is delivered after harvest. Admin runs the catalogue, verifies operators, monitors everything.
- **Problem it solves:** 3–4 middlemen inflate buyer prices and depress farmer income; pre-orders invert both (farmer knows demand + paid early; buyer gets traceable, fresh produce fairly priced).
- **Target audience:** city buyers (kg-scale fresh produce), farmer cooperatives/agro-entrepreneurs, one platform Admin.
- **Business model:** *None defined in the assignment* — no commission/subscription. BDT only; flat per-order delivery charge set by the operator. Do not invent monetisation, subscriptions, carts, or COD.

## 2. Mandatory Technology Stack

| Layer | Choice (non-negotiable unless ADR superseded) |
|---|---|
| Frontend | **Next.js 16 App Router + TypeScript + Tailwind v4 + Motion** (`motion/react`, ex-framer-motion), feature-oriented folders |
| Backend | **Separate Express 5 + TypeScript** app, feature modules (route/controller/service/model/validators) |
| Database | **MongoDB native driver** (ADR-002 Accepted); five core application collections plus the owner-approved `ai_conversations` (ADR-007) and `reviews` (ADR-015) exceptions |
| Auth | **BetterAuth** (Mongo adapter, server-hosted) + **JWT plugin**; cookie sessions for UI, Bearer JWT (JWKS-verified, 15-min) for APIs — Challenge 2 |
| Payment | **Stripe Checkout only** (ADR-010); webhook-confirmed only |
| AI | **Groq via the Express server only** (`modules/ai`, ADR-006 supersedes the planned Gemini); key server-side, never client; login-only for Buyers/Operators with persisted conversations (ADR-007), rate-limited |

Versions in scaffolds today: Next 16.5.2, React 19, Express 5.3, `mongodb` ^7.10.1. **Installed-version docs win over course notes** (Next 16 Proxy/async-params, Motion rename, BetterAuth adapter paths — see TECHNICAL-RESEARCH).

## 3. Architecture Rules

- **Two deployables, no microservices:** Next.js client (Vercel) + Express server (public HTTPS). (ADR-001)
- **Server owns all business rules.** Client computes display-only values (live order total); server recomputes authoritatively. No duplicated logic beyond that mirror.
- **API:** REST/JSON under **`/api/v1`** (owner decision 2026-12-17 — matches scaffold mount). Envelope `{success,message,data|errors}`; status conventions in API-SPEC §1. BetterAuth mounts at `/api/v1/auth`.
- **Data boundaries:** routes → controllers → services → models only. No DB calls in routes/controllers; no HTTP concepts in services.
- **Client guards/routes are UX only** — never the security boundary (Next Proxy is optimistic-only if used at all).
- **Production auth routing (ADR-014 supersedes ADR-013):** browser auth and API calls use the frontend origin, with Next's `/api/v1/*` rewrite forwarding to Express. Set client `NEXT_PUBLIC_BETTER_AUTH_URL`, server `BETTER_AUTH_URL`, and server `CLIENT_URL` to the exact frontend origin; set client `API_PROXY_TARGET` and `API_ORIGIN` to the Express HTTPS origin (`API_ORIGIN` is for server-side reads and Proxy lookups). Google callback is `<frontend origin>/api/v1/auth/callback/google`. Local development remains direct to Express, with the rewrite unset. Keep Better Auth's Secure, HttpOnly, SameSite=Lax state/session cookie defaults.

## 4. Application Roles

| Role | Can | Cannot |
|---|---|---|
| **Buyer (`user`)** | Browse public batches; pre-order+pay (logged-in only); track own orders; view own payment history; update own profile; use AI chat | Order as operator/admin; see others' orders; change order/payment states directly |
| **Operator (`operator`)** | *After Admin verification:* create/edit/delete **own** batches under state rules; dispatch→deliver; cancel failed batch; see own buyer lists + stats | Sell before `isVerified`; touch others' batches/crops/users; order as buyer; edit non-open batches |
| **Admin (`admin`)** | Crop CRUD (+activate/deactivate); verify/unverify operators; manage users; read all batches/transactions; analytics + chart | Self-register (impossible — seeded/provisioned); place orders; fulfil batches (operator's job); delete in-use crops |

Registration accepts only `user`/`operator` roles (anything else ⇒ `user`, hook-enforced); email/password and Google sign-in are supported (Google OAuth restored by ADR-012; Google signups default to `user`); `isVerified` is server-owned, starts `false`.

## 5. Database Rules

- **Five core collections plus two sanctioned exceptions:** `users` (BetterAuth's, renamed via `modelName`), `crops`, `batches`, `orders`, `payments`, plus `ai_conversations` (ADR-007) and `reviews` (ADR-015). BetterAuth's `session/account/verification/jwks` are auth infrastructure, outside the count. Any further application collection requires a superseding ADR.
- **References:** `batches.cropId→crops`, `orders.batchId→batches`, `payments.orderId→orders`, and `reviews.orderId/batchId` (ObjectIds); people referenced by **email snapshots** (`buyerEmail`/`operatorEmail`) — token identity and scoping key. Reviews are derived from a delivered, paid order; the client supplies no buyer/farm IDs.
- **Ownership scoping:** buyer→own orders/payments; operator→own batches + their orders; admin→all. Always from token email (BR-030).
- **Inventory consistency:** `availableKg` starts `=totalKg`, decreases **only** via the atomic conditional decrement at validated payment, never negative; sold-kg and Sold-Out (`open ∧ availableKg=0`) are derived, never stored counters. Pending orders hold **no** stock reservation.

## 6. Critical Business Rules (BR-001…034 in BRD §6; test via AC-IDs)

1. **Verification gate:** only `isVerified` operators create batches, only from `isActive` crops (BR-021).
2. **Batch creation:** future harvest date, positive numbers, server-filled snapshots, `status='open'`, `availableKg=totalKg`.
3. **Order validation:** batch open + unexpired; qty whole kg, `≥minOrderKg`, `≤availableKg` — checked client **and** server (server wins). Districts (farm + delivery) come from the canonical 64-district list.
4. **Pricing:** `totalAmount = qty×pricePerKg + deliveryCharge` computed **server-side only**; stored order starts `pending`/`unpaid` with unique `tranId`.
5. **Payment validation:** confirm **only** from a signature-verified Stripe webhook with matching order, session, amount, and currency. Browser redirects are hints, never proof. Failures ⇒ FAILED/CANCELLED records + `failed` order, stock untouched.
6. **Inventory deduction:** single atomic conditional update (`open ∧ availableKg ≥ qty`, `$inc −qty`) *after* validation. No match ⇒ order `cancelled`/`refund_pending`, VALID row retained, buyer told (Challenge 4 — never read-modify-write).
7. **Fulfilment:** `open→dispatched→delivered` cascades to orders; `open→cancelled` ⇒ paid orders `cancelled`+`refund_pending`. Terminal states are final; illegal edges rejected (409). Cancelled-payment/failed orders never touch stock.
8. **Guards:** batch edit only while open + `totalKg ≥ sold`; batch delete only with zero confirmed orders; crop delete only if unused (else deactivate).

## 7. Security Rules

- **JWT:** `verifyToken` (JWKS signature/iss/aud/exp, 15-min tokens, refetch-on-401-once) → **401** invalid/missing. Role middlewares re-load role+`isVerified` from DB → **403** wrong role/unverified/not-owner. Role claims in the token are advisory only.
- **Ownership:** every scoped query filters by token email; `:id` routes re-check ownership in the service (404-vs-403 convention: AUTHORIZATION D-AUTHZ-1).
- **Secrets:** server `.env` only (Mongo, BetterAuth, Stripe, Groq key); client `.env.local` public values only (`NEXT_PUBLIC_*`). Groq and Stripe secret keys **never** in client code/bundle — browser calls only our `/api/v1/ai/chat`; Stripe webhooks are signature-verified server-side. `.env*` git-ignored; never log secrets/passwords/tokens.
- **Registration:** role/`isVerified` server-owned via hooks (AUTHENTICATION §3.1); generic login errors; passwords only as BetterAuth hashes.
- **Transport/CORS:** HTTPS; CORS allowlist + BetterAuth `trustedOrigins` = production client origin (+localhost dev); Helmet + `x-powered-by` off recommended (F-24).

## 8. Coding Standards (summary — normative: ENGINEERING-STANDARDS.md)

- **TypeScript:** strict on; ESM server (`nodenext`, `.js` import extensions), bundler resolution client (`@/*` alias); no `any` (use `unknown`+narrowing); string-union enums mirroring DB values.
- **Naming:** kebab-case files (server) / PascalCase components (client); camelCase vars; UPPER_SNAKE constants & env vars; DB fields exactly as DATABASE.md.
- **Errors:** services throw typed errors (status+safe message); central 4-arg Express handler last; envelope per API-SPEC; client toasts + inline field errors (never `alert()`).
- **Validation:** server validators authoritative; client mirrors for UX. Money server-computed (2dp BDT), kg integers.
- **Structure:** `modules/<feature>/{route,controller,service,model,validators}` server-side; `app/` routes = assignment table client-side; single `lib/api.ts` + `lib/auth-client.ts` entry points. **Testing:** Vitest unit/integration (mocked Stripe/Groq), Playwright E2E — per TEST-PLAN §6 register (P0 set includes TC-003/010/011/012/013/025/027/029/040/042…045/047…052/054/063/070…073/079).
- **Git:** feature branches, conventional messages, **merge commits (no squash)**, ≥20 client + ≥12 server *meaningful* commits (working increments only — never artificial), checklist per PR (CODE-REVIEW-CHECKLIST).

## 9. Documentation References (read in this order for most tasks)

| Doc | Read when |
|---|---|
| `01-discovery/ASSIGNMENT-ANALYSIS.md` | Anything about *what the assignment demands* (source of truth; §24 checklist) |
| `02-requirements/PRD.md` + `BRD.md` + `SRS.md` | *What to build*: features (FR-), business rules (BR-), software reqs (FR-/NFR-) |
| `02-requirements/ACCEPTANCE-CRITERIA.md` + `REQUIREMENTS-TRACEABILITY.md` | Writing/verifying tests; checking coverage (core AC-001…075 ↔ TC-001…083; review extension AC-076…082 ↔ TC-084…090) |
| `03-research/TECHNICAL-RESEARCH.md` (+ `DOCUMENTATION-REGISTER.md`) | Before using any framework API — verified facts F-01…43 with sources; check installed-version docs first |
| `04-architecture/ARCHITECTURE.md` | System shape, flows, deployment |
| `04-architecture/API-SPEC.md` | Any endpoint work — contracts, guards, errors (normative) |
| `04-architecture/AUTHENTICATION.md` / `AUTHORIZATION.md` | Auth/session/JWT config; permissions/ownership matrix |
| `04-architecture/DATABASE.md` + `INDEXES-AND-QUERIES.md` | Schema, indexes, atomicity, query shapes (no model code yet — ADR-002 open) |
| `04-architecture/FOLDER-STRUCTURE.md` | Where new files go |
| `05-business-workflows/` (ORDER-LIFECYCLE, INVENTORY-MANAGEMENT, PAYMENT-FLOW) | Money/stock/state-machine work — read all three together |
| `07-design/` (DESIGN-DIRECTION, PAGE-INVENTORY, COMPONENT-PLAN) | Any UI work — tokens, per-page spec, component contracts |
| `08-testing/TEST-PLAN.md` + `CRITICAL-TEST-CASES.md` | Test design/execution; critical cases first |
| `09-planning/` (ROADMAP, SPRINT-PLAN, DEFINITION-OF-DONE, RISKS) | Sequencing, done-ness, known risks |
| `11-engineering/` (ENGINEERING-STANDARDS, GIT-WORKFLOW, CODE-REVIEW-CHECKLIST) | Daily coding/git/review practice |
| `decisions/ADR-001…010` | *Why* — read the relevant ADR before challenging a decision; ADR-010 makes Stripe Checkout the sole payment provider |
| `06-security/SECURITY.md`, `THREAT-MODEL.md` | Index pages pointing to where security substance lives (SRS §15, AUTHENTICATION/AUTHORIZATION, PAYMENT-FLOW §11, RESEARCH F-39/40) |

Also: `01-discovery/` (vision/personas/journeys/competitor research) for product intent; `docs/reference/assignment-10.md` is a pointer — the brief's normative extraction lives in ASSIGNMENT-ANALYSIS.

## 10. Development Restrictions — Owner Approval Required

Do **not** change any of these without explicit project-owner approval (and an ADR superseding the cited doc):

1. **Persistence layer** — native MongoDB driver is accepted (ADR-002); do not introduce an ODM.
2. **Collection inventory** — five core collections plus the `ai_conversations` (ADR-007) and `reviews` (ADR-015) exceptions; the email-snapshot referencing style remains normative (DATABASE §1–2).
3. **API prefix `/api/v1`**, envelope/status conventions (API-SPEC §1) — changing them breaks clients, webhooks and ACCEPTANCE mapping.
4. **Auth model:** BetterAuth+JWT split, server-owned role/isVerified, `minPasswordLength:6` override, cookieCache stance (ADR-003).
5. **Money/stock invariants:** server-computed totals, signed-webhook validation before confirmation, atomic decrement, and idempotency (ADR-010 supersedes ADR-004's provider decision while retaining these safeguards) — never weaken for convenience.
6. **Role permissions & verification gate** (AUTHORIZATION matrix; BR-021…034 business rules) — including the open edges D-AUTHZ-1 (404-vs-403) and OD-3 (unverify effect on existing batches), which are *defaults pending confirmation*, not licences to improvise.
7. **Mandatory stack** (§2) and separate-app topology (ADR-001). Ratings/reviews remain optional for assignment scoring, but are explicitly owner-approved before the release gate by ADR-015; other optional features remain deferred until the gate passes.
8. **Commit/edit discipline:** no artificial commits, no squash-merging away counted history, no secrets in repo — ever (GIT-WORKFLOW).
