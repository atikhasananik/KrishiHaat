# Development Roadmap — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 · Plan only (no implementation by this task) |
| Sequence logic | Dependency-ordered: identity → master data → supply → discovery → money → dashboards → AI → hardening → deploy. Testing is **continuous** (unit/integration per milestone) with a dedicated hardening milestone (M11). |
| Commit targets | ≥20 meaningful client commits, ≥12 meaningful server commits (assignment). Planned natural increments below total **23 client / 17 server** (buffer above floors). Rule: a commit is made only when the increment works — never manufacture commits (GIT-WORKFLOW.md). Server repo needs `git init` in M1 (currently not a repo). |

## Milestone Overview

| # | Milestone | Depends on | Planned commits (C/S) |
|---|---|---|---|
| M1 | Project foundation | — | 2 / 3 |
| M2 | Authentication & profiles | M1 | 3 / 2 |
| M3 | Crop management (Admin) | M2 | 2 / 1 |
| M4 | Operator verification | M2 (admin users) | 1 / 1 |
| M5 | Harvest batch management | M3, M4 | 2 / 2 |
| M6 | Buyer browsing & discovery (incl. Challenge 1+3) | M5 (read APIs can start on shape) | 3 / 1 |
| M7 | Orders & inventory | M2, M5 | 2 / 1 |
| M8 | Stripe Checkout integration | M7 | 1 / 2 |
| M9 | Role dashboards & analytics | M3–M8 surfaces | 4 / 1 |
| M10 | Gemini AI integration | M5 (grounding data) — *sequence-adjusted: can parallel M9* | 1 / 1 |
| M11 | Testing & seed data (hardening) | M1–M10 | 1 / 1 |
| M12 | Deployment & final documentation | M11 | 1 / 1 |

---

## M1 — Project Foundation
- **Objective:** Both apps build, run, and share conventions; persistence decision locked.
- **Features:** server `noEmit`/build fix (separate build config or tsx runtime, F-10/AC-072); env scaffolding (`.env.example` both sides, fail-fast validation); CORS allowlist + error envelope + central error handler; DB connection; folder skeletons per FOLDER-STRUCTURE; `/api/v1` prefix confirmed in `app.ts`; Mongoose-vs-native decision recorded (ADR-002) — *blocks M3+ data work*.
- **Dependencies:** none. **Deliverables:** runnable empty shells, health endpoint, ADR-002, updated README stubs.
- **Acceptance:** clean-clone install/build/start both apps (AC-072); `GET /api/v1/health` 200.
- **Testing:** smoke build in CI/local; config boot failure test (missing secret ⇒ clear error).
- **Completion:** AC-072 green; decision OD-4 closed in writing.

## M2 — Authentication & Profiles
- **Objective:** Real accounts for all roles with sanitised signup and JWT-ready APIs.
- **Features:** BetterAuth server (Mongo adapter, `users` modelName, email/password + Google OAuth; Google credentials server-only per ADR-012), additionalFields + sanitising hook (`role`/`isVerified` server-owned, F-16/17), `minPasswordLength:6` override (F-20), JWT plugin + client (`authClient.token()`), `/login` `/register` `/dashboard/profile`, guards with return-to + reload safety, `verifyToken` + role middlewares, `PATCH /users/me`.
- **Dependencies:** M1. **Deliverables:** auth flows E2E, middleware matrix endpoints stub-guarded.
- **Acceptance:** AC-001…013, AC-015/016; TC-010/011/012 module-level.
- **Testing:** Vitest integration for hook sanitisation + 401/403 matrix; Playwright login/reload flows.
- **Completion:** AC-001…013 pass; no password or secret in client bundle/repo (AC-070 partial).

## M3 — Crop Management (Admin)
- **Objective:** Admin-owned master catalogue operators depend on.
- **Features:** crop model/indexes, admin CRUD + activate/deactivate + delete-guard, admin crops UI (table/modal form). Public active-list endpoint (needed by M5 form).
- **Dependencies:** M2 (admin guard). **Deliverables:** crop module end-to-end.
- **Acceptance:** AC-017…020. **Testing:** integration CRUD/uniqueness/delete-guard; **Completion:** verified operator can select active crops in API (UI lands M5).

## M4 — Operator Verification
- **Objective:** The trust gate: unverified cannot sell; admins clear the queue.
- **Features:** admin users list (role filter), verify/unverify endpoint + UI, pending-count plumbing, unverified banner + Add-Batch block (UI shell; form itself M5).
- **Dependencies:** M2. **Deliverables:** verification lifecycle demonstrable with two operator accounts.
- **Acceptance:** AC-005/013/014, TC-013. **Testing:** 403-before/allowed-after integration pair. **Completion:** end-to-end demo: register operator → banner → admin verifies → gate opens.

## M5 — Harvest Batch Management
- **Objective:** Verified operators publish and fulfil harvest batches.
- **Features:** batch model (snapshots, indexes §1.3), create (verified+active checks), my-batches list, edit/delete guards, status transitions + order cascades (orders collection exists as cascade target — minimal order module stub if M7 not started: cascade predicates must no-op safely), batch buyer-list endpoint skeleton, Add-Batch + My-Batches UI.
- **Dependencies:** M3 (crops), M4 (verification). **Deliverables:** batch lifecycle minus payments.
- **Acceptance:** AC-021…026 (buyer-list totals assert after M7 seeds orders). **Testing:** state-machine unit matrix (TC-079), cascade integration.
- **Completion:** operator can create→edit→dispatch→deliver a batch with correct guards.

## M6 — Buyer Browsing & Discovery (Challenge 1+3)
- **Objective:** Public catalogue with server-side search/filter/sort/pagination.
- **Features:** public list/detail APIs (single match-builder page+count), batch service query indexes, Home (hero, 6 latest, sections), `/batches` (URL params, 9/page, pagination UI), details page (progress, operator card), About, 404/loading conventions. *Sequence note:* list API shape can start against M5 models before UI polish.
- **Dependencies:** M5. **Deliverables:** public site feature-complete.
- **Acceptance:** AC-031…039. **Testing:** API pagination/search assertions (TC-035…039), responsive grid E2E.
- **Completion:** Challenge 1+3 demonstrable incl. reload persistence.

## M7 — Orders & Inventory
- **Objective:** Pre-order creation with stock correctness *before* money moves.
- **Features:** order model/validators, create-with-server-total + tranId, quantity rules, my-orders API, inventory guards (no deduction pre-validation), buyer orders UI + tracking badges.
- **Dependencies:** M2, M5. **Deliverables:** pending orders exist and are tracked; stock provably untouched (AC-044).
- **Acceptance:** AC-040…044, AC-046, AC-053/054 (stats after payments exist in M8 — re-verify then). **Testing:** boundary matrix AC-042 both UI+API. **Completion:** tamper tests pass (AC-043).

## M8 — Stripe Checkout Integration
- **Objective:** Validated payments confirm orders and decrement stock atomically; failures are safe.
- **Features:** Stripe Checkout creation, signed raw-body webhook, idempotent payment/order/stock settlement, and safe failure/expiration paths.
- **Dependencies:** M7. **Deliverables:** Stripe test-mode webhook on a staging-like public URL; supported merchant country and BDT eligibility verified before live use.
- **Acceptance:** AC-047…052 and AC-075; critical TC-045/048/049/050/051/075. **Testing:** mocked Stripe integration plus Stripe test-mode webhook smoke.
- **Completion:** oversell race ×20 green; duplicate Stripe webhook deliveries are no-ops; Stripe account eligibility documented before live enablement.

## M9 — Role-Based Dashboards & Analytics
- **Objective:** Each role sees its numbers and worklists (aggregation-backed).
- **Features:** buyer overview/payments pages finalisation, operator overview stats + buyer list, admin overview + chart + transactions/batches/users pages, shared badge/table/stat components.
- **Dependencies:** M3–M8 data. **Deliverables:** dashboards match PAGE-INVENTORY P-13…P-24.
- **Acceptance:** AC-053…059 (re-run AC-053 after payments). **Testing:** aggregation recomputation integration tests (TC-056/057). **Completion:** every figure traceable to a pipeline (spot-checked).

## M10 — Gemini AI Integration *(sequence-adjusted: parallel with M9)*
- **Objective:** Grounded Harvest Assistant, server-only.
- **Features:** `modules/ai` + `POST /api/v1/ai/chat`, system instruction, DB grounding (top open batches), loading/friendly-error UX, navbar entry.
- **Dependencies:** M5 (batches for grounding), M2 (JWT guard). **Deliverables:** chat answers from live data.
- **Acceptance:** AC-060…063. **Testing:** mocked-provider integration + forced-quota E2E; key-leak inspection (TC-063). **Completion:** no-match honesty + off-topic decline verified.

### Owner-approved scope extension — Ratings & Reviews (ADR-015)

The assignment marks ratings/reviews optional, but the owner explicitly approved
this bounded extension after core order/delivery work and before M11 hardening.
It does not reorder or waive M11/M12, alter PRD §10, or authorize other optional
features. Validate review ownership/eligibility, duplicate-index enforcement,
farm aggregation, public privacy, and the buyer UI as part of the hardening
suite; staging smoke must use a safe test account and a paid, delivered order.

## M11 — Testing & Seed Data (hardening)
- **Objective:** Full suite green on ephemeral DBs; demo dataset complete and consistent.
- **Features:** remaining E2E/security/visual suites (including review eligibility, privacy, aggregation, and duplicate-race cases), seed script (≥8 crops, ≥2 verified +1 pending operators, ≥10 batches all states, paid orders — internally consistent), invariant audits (stock, revenue), defect burn-down.
- **Dependencies:** M1–M10. **Deliverables:** seed runbook + green suite report.
- **Acceptance:** PRD §10 items 1–5 rehearsed locally/staging. **Testing:** this milestone *is* testing. **Completion:** zero Sev1/Sev2 open; AC-073 satisfied on staging.

## M12 — Deployment & Final Documentation
- **Objective:** Production-correct submission.
- **Features:** client (Vercel) + server (public HTTPS host) with env parity, CORS/trustedOrigins/Stripe webhook URL set, prod seed + test accounts, README(s) complete (credentials, features incl. AI and owner-approved reviews, packages), commit-count audit, final smoke (AC-071).
- **Dependencies:** M11. **Deliverables:** live URLs, submission fields (admin/operator/user creds, repo links).
- **Acceptance:** AC-070…073 + PRD §10 all items. **Testing:** prod smoke script. **Completion:** Definition-of-Done (release level) signed off; tag/release notes.

*Continuous throughout: docs updates in the same commit as behaviour changes; no milestone is "done" without its acceptance criteria passing (DEFINITION-OF-DONE.md).*
