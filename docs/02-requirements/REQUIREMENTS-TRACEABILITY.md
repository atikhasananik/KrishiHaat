# Requirements Traceability Matrix — KrishiHaat

| Field | Value |
|---|---|
| Product | KrishiHaat (Assignment-10, CAT-0008) |
| Version | 1.0 — 17 Dec 2026 · **Planning document. Every row is status `Planned` — nothing is marked implemented or tested.** |
| Inputs | Assignment brief (checklist: ASSIGNMENT-ANALYSIS §24) · `PRD.md` · `BRD.md` · `SRS.md` · `ACCEPTANCE-CRITERIA.md` |
| Test cases | TC-NNN in the last column are **reserved** for `docs/08-testing/TEST-PLAN.md` / `CRITICAL-TEST-CASES.md`; TC numbering mirrors AC numbering (TC-045 ↔ AC-045). No TC has been executed. |

**How to read:** RT-NN = matrix row. *Requirement ID* = SRS FR/NFR (primary) + PRD/BRD IDs where the SRS has no native ID. *Module* = implementation home (server module / client area). *Acceptance Criteria* = `ACCEPTANCE-CRITERIA.md` IDs. A mandatory assignment item is covered only if its row has ≥1 Requirement ID **and** ≥1 AC/TC.

---

## 1. Traceability Matrix (mandatory requirements)

| Assignment Requirement | Requirement ID | Module | Acceptance Criteria | Test Case |
|---|---|---|---|---|
| RT-01 Navbar: logo consistency, public links, Login/Register logged-out, avatar dropdown (name, role badge, role dashboard, Logout), sticky + active highlight + hamburger **[M]** | PRD FR-X-02 → SRS NFR-003, FR-042, FR-049, FR-057 | client layout/Navbar | AC-068, AC-069 | TC-068, TC-069 |
| RT-02 Footer: logo/tagline, quick links, categories, contacts, year, socials with **new X logo** **[M]** | PRD FR-X-03 → SRS NFR-003 | client layout/Footer | AC-069 | TC-069 |
| RT-03 Separate public Main Layout vs Dashboard Layout (sidebar + topbar, Home link, role menus) **[M]** | PRD FR-X-01 → SRS NFR-001, NFR-002 | client layouts | AC-068 | TC-068 |
| RT-04 Home hero + Browse/Sell CTAs + Motion on banner/cards **[M]** | SRS FR-001, NFR-006 | client Home | AC-031, AC-067 | TC-031, TC-067 |
| RT-05 Home: 6 latest open batches (`availableKg>0`), equal cards with mandated fields **[M]** | SRS FR-002, NFR-009 | client Home, batch service | AC-031 | TC-031 |
| RT-06 Home: How-It-Works 4 steps + one original extra section **[M]** | SRS FR-003 | client Home | AC-031 | TC-031 |
| RT-07 `/batches` grid 3/2/1, same card, Sold Out badge+disabled, empty state **[M]** | SRS FR-004 | client Batches | AC-032, AC-066 | TC-032, TC-066 |
| RT-08 Batch details: all mandated fields + stock progress + operator summary **[M]** | SRS FR-005 | client BatchDetails | AC-033 | TC-033 |
| RT-09 `/about` page + custom farm-themed 404 (`not-found.tsx`) **[M]** | SRS FR-006, FR-007, FR-096 | client app | AC-034 | TC-034 |
| RT-10 BetterAuth (Mongo adapter) + additionalFields, defaults `user`/`false` **[M]** | SRS FR-050, FR-045 | server modules/auth | AC-001, AC-074 | TC-001, TC-074 |
| RT-11 Register: fields, 64-district dropdown, Operator⇒farmName, role sanitisation, toasts/redirect **[M]** | SRS FR-043, FR-045, FR-052, FR-088, FR-089 | client Register, server auth | AC-001…AC-005 | TC-001…TC-005 |
| RT-12 Password rules (≥6, upper+lower) with inline errors **[M]** | SRS FR-044, FR-087 | client Register (+server D) | AC-002 | TC-002 |
| RT-13 Email/password and Google login + return-to/dashboard redirect; logged-in bounce from auth pages **[M]** | SRS FR-046…FR-049 | client Login, server auth | AC-006…AC-010 | TC-006…TC-010 |
| RT-14 Unverified-operator banner + Add-Batch blocked until verified **[M]** | SRS FR-058, FR-055; BRD BR-021 | client OperatorDash, batch service | AC-005, AC-013 | TC-005, TC-013 |
| RT-15 Pre-order gating: logged-out→login+return; operator/admin blocked w/ note; sold-out/closed/expired disabled w/ reason **[M]** | SRS FR-027 | client BatchDetails | AC-009, AC-040 | TC-009, TC-040 |
| RT-16 Order form fields (name/email read-only) + live price summary **[M]** | SRS FR-028, FR-029, FR-094 | client order form | AC-041 | TC-041 |
| RT-17 Quantity validation client **and** server (whole, ≥min, ≤available) **[M]** | SRS FR-030, FR-090; BRD BR-023 | client form, order service | AC-042 | TC-042 |
| RT-18 Server creates `pending`/`unpaid` order, unique tranId, server total, snapshots **[M]** | SRS FR-031, FR-066, FR-093 | server modules/order | AC-043 | TC-043 |
| RT-19 Dashboard shell: collapsible sidebar (role menu), topbar photo/name/role, Home link **[M]** | PRD FR-X-01 → SRS NFR-002, FR-042 | client DashboardLayout | AC-015, AC-068 | TC-015, TC-068 |
| RT-20 Buyer overview stats (4 cards) **[M]** | SRS FR-037 | client UserDash, order/payment services | AC-053 | TC-053 |
| RT-21 Buyer orders table/cards + status filter + badges **[M]** | SRS FR-036 | client UserOrders | AC-054, AC-059 | TC-054, TC-059 |
| RT-22 Buyer payment history **[M]** | SRS FR-038 | client UserPayments | AC-055 | TC-055 |
| RT-23 Operator overview aggregation stats (4 cards) **[M]** | SRS FR-039, FR-041, NFR-008 | server batch/payment aggregation | AC-056 | TC-056 |
| RT-24 Operator Add-Batch (verified-only validated form, session identity, open/avail=total) **[M]** | SRS FR-018, FR-019, NFR-011 | client AddBatch, batch service | AC-021…AC-023 | TC-021…TC-023 |
| RT-25 Operator My-Batches: edit/delete rules, status buttons + cascades, cancel modal, buyer list + summary **[M]** | SRS FR-020…FR-026, FR-100 | client MyBatches, batch service | AC-024…AC-030 | TC-024…TC-030 |
| RT-26 Admin overview aggregation (4 cards incl. pending count) + 1 chart **[M]** | SRS FR-040, FR-041, NFR-008 | server admin stats, client chart | AC-057 | TC-057 |
| RT-27 Admin crops full CRUD + activate/deactivate + delete guard **[M]** | SRS FR-014…FR-017 | client AdminCrops, crop service | AC-017…AC-020 | TC-017…TC-020 |
| RT-28 Admin users: role filter, verify/unverify operator **[M]** | SRS FR-040, FR-059 | client AdminUsers, user service | AC-058, AC-014 | TC-058, TC-014 |
| RT-29 Admin all-batches read-only + status filter **[M]** | SRS FR-040 | client AdminBatches | AC-058 | TC-058 |
| RT-30 Admin transactions + status filter + VALID total headline **[M]** | SRS FR-040; BRD BR-050 | client AdminTransactions | AC-058 | TC-058 |
| RT-31 Profile update (all roles; farmName for operators), email/role read-only, navbar sync **[M]** | SRS FR-042, NFR-017 | client Profile | AC-015, AC-016 | TC-015, TC-016 |
| RT-32 Stripe Checkout: protected session creation, server-computed amount, hosted redirect, signed webhook settlement **[M]** | SRS FR-074, FR-075, FR-072 | server modules/order+payment | AC-047 | TC-047 |
| RT-33 Success: signed webhook session/order/amount/currency match, VALID record, confirm, stock decrement, informational redirect **[M]** | SRS FR-076, FR-077 | server modules/payment | AC-048, AC-049 | TC-048, TC-049 |
| RT-34 Async failure/session expiry: FAILED/CANCELLED record, order failed; stock unchanged until verified success (FR-032) **[M]** | SRS FR-078, FR-032 | server modules/payment | AC-044, AC-050, AC-051 | TC-044, TC-050, TC-051 |
| RT-35 Result pages: server status/details/My Orders; Checkout cancellation stays pending until confirmation or expiry **[M]** | SRS FR-079, FR-098 | client Payment pages | AC-048, AC-050, AC-051 | TC-048, TC-050, TC-051 |
| RT-36 Never trust client amount (session creation + signed webhooks) **[M]** | SRS FR-080, FR-024→FR-031 | server order/payment | AC-052, AC-043 | TC-052, TC-043 |
| RT-37 AI server-only (`modules/ai`, own API, key in server env) **[M]** | SRS FR-081, NFR-012, NFR-013 | server modules/ai | AC-063 | TC-063 |
| RT-38 AI system instruction, stays on KrishiHaat topic **[M]** | SRS FR-082 | server modules/ai | AC-061 | TC-061 |
| RT-39 AI marketplace search is intent-filtered against real open/in-stock batch data; linked structured results; honest no-match/DB failure **[M]** | SRS FR-083 | server modules/ai + batch service; client chat | AC-060, AC-061 | TC-060, TC-061, TC-091…096 |
| RT-40 AI loading state + friendly error incl. quota **[M]** | SRS FR-084, FR-101 | client AI page | AC-062 | TC-062 |
| RT-41 AI placement (navbar/dashboard) + README description **[M]** | SRS FR-085 | client Navbar/Dashboard, README | AC-060, AC-073 | TC-060, TC-073 |
| RT-42 AI committed feature: Harvest Assistant chatbot **[M, D-choice]** | SRS FR-086 | client AI page, server ai | AC-060 | TC-060 |
| RT-43 Loading/skeletons, toasts (no alerts), empty states, confirmation modals **[M]** | SRS FR-095, FR-099, FR-100; NFR-004, NFR-005 | client-wide | AC-066, AC-067 | TC-066, TC-067 |
| RT-44 Seed data live (≥8 crops, ≥2 verified ops, ≥10 batches mixed states, paid orders) **[M]** | SRS FR-064; BRD BR-043 | server seed | AC-073, AC-074 | TC-073, TC-074 |
| RT-45 Responsive + consistent design (grid, badges, logo, X logo, original) **[M]** | SRS NFR-002, NFR-003 | client-wide | AC-068, AC-069 | TC-068, TC-069 |
| RT-46 Modular server pattern (route/controller/service/(collection-layer) per feature) **[M]** | SRS NFR-001; FR-065 (adaptation) | server modules/* | AC-064, AC-072 | TC-064, TC-072 |
| RT-47 Env hygiene: `.env.local` client, `.env` server; Groq key server-only **[M]** | SRS NFR-012, NFR-013 | config both tiers | AC-063, AC-070 | TC-063, TC-070 |
| RT-48 ≥20 client + ≥12 server meaningful commits; READMEs (name/purpose/URL/credentials/features/packages) **[M]** | SRS NFR-023 | repos | AC-073 | TC-073 |
| RT-49 Deployment: prod domains in CORS + trustedOrigins + Stripe webhook URL; no CORS/404/504; clean build **[M]** | SRS NFR-014, NFR-018…NFR-022 | hosting/config | AC-070, AC-071, AC-072 | TC-070…TC-072 |
| RT-50 Reload safety: no route errors on reload; logged-in never bounced to Login **[M]** | SRS FR-057, NFR-019 | client guards | AC-010, AC-071 | TC-010, TC-071 |
| RT-51 Exactly 5 collections with §8.1 fields/defaults/enums **[M]** | SRS FR-060 | server modules/* (data) | AC-074 | TC-074 |
| RT-52 Collection relationships/integrity **[M]** | SRS FR-061 | server services | AC-074 | TC-074 |
| RT-53 Uniques (crop name, tranId) + supporting indexes **[M/D]** | SRS FR-062, FR-063 | MongoDB indexes | AC-018, AC-043, AC-074 | TC-018, TC-043, TC-074 |
| RT-54 Snapshot fields written from authoritative sources **[M]** | SRS FR-066 | server services | AC-021, AC-023, AC-043 | TC-021, TC-023, TC-043 |
| RT-55 Native-driver collection layer instead of Mongoose models **[D — deviation]** | SRS FR-065 | server modules/* | AC-074 | TC-074 |
| RT-56 **Challenge 1:** server search/filter/sort on `/batches`, URL-persisted **[C]** | SRS FR-008…FR-011 | client Batches, batch service | AC-035…AC-039 | TC-035…TC-039 |
| RT-57 **Challenge 2:** JWT bearer + verifyToken/Role middlewares (401/403, isVerified, token scoping) **[C]** | SRS FR-051, FR-053…FR-056, FR-068, NFR-015 | client api layer, server middlewares | AC-011, AC-012, AC-064 | TC-011, TC-012, TC-064 |
| RT-58 **Challenge 3:** server pagination 9/page + totals + reset-to-1 **[C]** | SRS FR-012, FR-013, FR-069, NFR-007 | batch service, client Batches | AC-038, AC-039 | TC-038, TC-039 |
| RT-59 **Challenge 4:** atomic decrement, oversell loser refund-pending, never negative **[C]** | SRS FR-034, FR-035 | server payment/batch services | AC-045 | TC-045 |
| RT-60 Optional Stripe Checkout backend provider **[ADR-009]** | Owner-approved change; ADR-009 | server payments/orders modules, `.env.example`, server README | AC-075 | TC-083 |

## 2. Optional Requirements (no marks — excluded from mandatory coverage)

| Assignment Requirement | Requirement ID | Module | Acceptance Criteria | Test Case |
|---|---|---|---|---|
| RT-O1 Rating & review after delivery (+ farm average on cards) **[Optional; owner-approved extension]** | PRD FR-REV-01…04; SRS FR-102…106; ADR-015 | server reviews/orders/batches modules; client batch cards/details and buyer orders | AC-076…082 | TC-084…090 |
| RT-O2 Second AI feature / AI banner images **[Optional]** | — (SRS FR-086 note only) | future | — deferred | — |
| RT-O3 PDF invoice for paid orders **[Optional]** | — | future | — deferred | — |
| RT-O4 Bangla/English toggle **[Optional]** | — | future | — deferred | — |
| RT-O5 Dark/light mode **[Optional]** | — | future | — deferred | — |

## 3. Coverage Audit

- **Assignment matrix:** RT-01…RT-59 = **59 rows**, all **[M]** except RT-53 (M/D indexes), RT-55 (**[D]** deviation), RT-42 (**[D]** feature choice within a mandatory requirement) and RT-56…59 **[C]** (Challenge 1–4, required for the 10 marks). RT-60 is a separately approved owner enhancement, not an assignment requirement.
- **Assignment checklist accounting (ASSIGNMENT-ANALYSIS §24):** its 42 grouped bullets = 41 mandatory bullets + 1 optional bullet. All 41 mandatory bullets map into RT-01…59 (matrix follows §24 order: layout/pages/auth → pre-order/payment/dashboards → AI/UX/data/submission → challenges). **Missing mandatory requirements: none identified.**
- **SRS completeness check:** every SRS FR-001…101 and NFR-001…023 appears in at least one row's Requirement ID (spot-verified areas: validation FR-087…094 → RT-11/12/16/17/24/31/36; error handling FR-095…101 → RT-09/35/40/43; API FR-067…073 → RT-32/49/57/58 + AC-064/065; performance NFR-007…011 → RT-05/23/24/58 and NFR-010 is **[R]**-only, see C-05). The owner-approved optional extension adds FR-102…106 and AC-076…082 without changing assignment coverage.
- **Weakest links (honest):** RT-01/02/03 (navbar/footer/layouts) have no dedicated SRS FR — they trace via PRD FR-X-01…03 → NFR-002/003 + AC-068/069 visual/functional inspection. RT-46 modularity is verified by inspection (AC-064/072), not behaviour. Both are flagged for the test plan to carry explicit checklist cases.

## 4. Duplicate, Conflicting & Unclear Requirements Register

| ID | Kind | Finding | Affected IDs | Disposition |
|---|---|---|---|---|
| C-01 | **Conflict** | Brief mandates Mongoose models per module; owner decision is native MongoDB driver. Examiner could deduct. | SRS FR-065, RT-55 | Recorded deviation; confirm with instructor; document in ADR-002 + README. Open. |
| C-02 | **Conflict — resolved** | API prefix: brief examples `/api/...` vs skeleton code mounting `/api/v1`. | SRS FR-067, AC-064 | ✅ Owner decision 2026-12-17: **`/api/v1`** everywhere (BetterAuth at `/api/v1/auth`); OD-1 closed, API-SPEC §1 updated. |
| C-03 | Unclear | Brief specifies no JSON envelope or codes beyond 401/403 (Challenge 2). | SRS FR-070/071, AC-065 | Adopted convention marked **[D]**; testable once adopted. |
| C-04 | Unclear | Unverify-operator effect on *existing* batches unspecified. | PRD §8.3, SRS FR-059 | Default **[D]**: blocks new writes only. Confirm at design. |
| C-05 | Unclear | No performance budgets in assignment; brief pagination sketch leaves `limit` uncapped. | SRS NFR-007/NFR-010 | Normative part = mandated behaviour only; numeric budgets + cap are **[R]** (NFR-010). |
| C-06 | Unclear | Refund *payout* mechanics after `refund_pending` unspecified (state only). | BRD BR-038 (A4), SRS FR-035/078 | Acceptance checks state+message only; copy must not promise automated payout. |
| C-07 | Duplicate (intentional, layered) | "Server computes total / never trust client" restated at business (BRD BR-024/BR-045), product (PRD), software (FR-031/074/080) levels. | RT-18/32/36 | Not a conflict — single behaviour, trace chain BRD→PRD→SRS→AC-043/047/052. Test once at API level. |
| C-08 | Duplicate (intentional) | Fulfilment cascades stated in workflows (BRD BR-017/018), batch rules (BR-026) and SRS transitions (FR-023…025). | RT-25 | Layered restatement; normative test point = AC-027…029/059. |
| C-09 | Clarified ambiguity | "Sold Out" looks like a batch status but is derived (`open` ∧ available=0); stored enum must not gain a sold-out value. | SRS FR-033, AC-046 | Explicit in SRS/AC; tests assert stored status unchanged. |
| C-10 | Risk/Unclear | Public `GET /batches` must never leak non-open or other-scoped data despite Challenge-2 "public" classification. | SRS FR-068, AC-064 | Test-plan must include scoping probes on public endpoints. |
| C-11 | Clarified by decision | Brief allows any one AI feature; multiple candidates cause scope ambiguity. | SRS FR-086, RT-42 | **[D]** Harvest Assistant chatbot committed; others **[Optional]**. |
| C-12 | Environment conflict | Server scaffold `tsconfig noEmit` vs `node dist/server.js` start — prod build would emit nothing. | SRS NFR-022, AC-072 | Resolved at build setup; gated by AC-072 clean-build test. |
| C-13 | Trace gap (minor) | Navbar/footer/layout have no dedicated SRS FR (see §3 weakest links). | RT-01…03 | Covered via NFR-002/003 + AC-068/069; recommend explicit TC checklists in TEST-PLAN. |
| C-14 | Scope guardrail | Competitor-research recommendations (progress-bar emphasis, trust copy) could be mistaken for requirements. | PRD App. A, SRS §14 [R] items | Fenced as [Recommendation]; excluded from this matrix's mandatory rows. |

## 5. Maintenance Rule

When any upstream document (brief addenda, PRD/BRD/SRS) changes a requirement: add/retire its RT row here, keep AC/TC numbering stable (never reuse retired IDs), and re-run the §3 audit (mandatory bullets covered? every SRS ID traced? conflicts updated?). **Status of this matrix: `Planned` for all rows — implementation and execution evidence belong to later phases.**
