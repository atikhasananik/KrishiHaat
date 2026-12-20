# Test Plan — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.3 — 20 Dec 2026 · **Krishi AI live search/results cases added (TC-091…096)** |
| Inputs | Assignment; PRD §9–10; BRD; SRS; `ACCEPTANCE-CRITERIA.md` (AC-001…082); ARCHITECTURE/API-SPEC/AUTHENTICATION/AUTHORIZATION/DATABASE/INDEXES; ORDER-LIFECYCLE/INVENTORY-MANAGEMENT/PAYMENT-FLOW; TECHNICAL-RESEARCH F-42/F-43 (tooling); ADR-015 |
| Case ID scheme | **TC-001…TC-074 mirror AC-001…074**; TC-075…082 are unit-only additions; TC-083 covers Stripe-only AC-075/ADR-010; TC-084…090 cover review AC-076…082/ADR-015; TC-091…096 cover live Krishi AI retrieval, result cards, and failure handling. Full step-level critical cases live in `CRITICAL-TEST-CASES.md` under the *same* TC IDs (no duplicates). |

## 1. Objectives & Scope

**Objectives:** prove every mandatory assignment requirement behaves correctly — especially money/stock correctness (no oversell, no unvalidated confirmation), role isolation, and production deployability (the assignment's 0-mark traps).

**In scope:** all SRS FR/NFR via AC-001…074 + unit additions TC-075…082; core Stripe Checkout/webhook coverage AC-075/TC-083; owner-approved review extension AC-076…082/TC-084…090; Krishi AI live search and result cards (TC-091…096); three role journeys; responsive/reload/session behaviour.
**Out of scope:** real-money payments, load/performance beyond smoke (assignment sets no budgets — SRS NFR-010 is [R]), penetration testing beyond the §6 probe set, physical fulfilment, email-deliverability (no email verification in assignment flow).

## 2. Test Levels & Tooling (from official docs, F-42/F-43)

| Level | Tool **[Recommendation]** | What it covers here | Notes (verified) |
|---|---|---|---|
| Unit | **Vitest** (`npm i -D vitest`, `*.test.*`, `vitest run`) | Validators, money/totals, tranId gen, district list, state-machine logic, service logic with mocked repos/clients | Docs tip: Vite ≥6.4 / Node ≥22.12 — project Node is v24.x ✅ (check at install) |
| Integration (API+DB) | Vitest **against the Express app + ephemeral test MongoDB** (in-memory or disposable Atlas DB **[build choice]**) | Endpoint contracts, middleware matrix, DB ops/indexes/uniques, aggregation correctness, payment service with mocked Stripe events/API | Mock Stripe at the service boundary — provider HTTP never in unit/integration runs |
| E2E | **Playwright** (`@playwright/test`, Chromium+Firefox+WebKit projects, mobile emulation) | Role journeys U-1…U-9, forms, guards/reload, responsive viewports, payment *pages* up to Stripe redirect | Stripe test-mode completion in E2E is environment-dependent — critical money assertions live at integration level (mocked events) + one staging webhook smoke (TC-048 prod variant) |
| Security probes | Vitest API tests (401/403/IDOR matrix) + Playwright (session/cookie behaviour) | §6 set | No scanner tooling researched/adopted in this plan |
| Visual/responsive | Playwright viewport projects (360/768/1280) + screenshots | NFR-002/003 (AC-068/069) | Screenshot baselines only after design freeze |

## 3. Entry / Exit Criteria

**Entry:** seed builders produce BR-043 volumes on a scratch DB; env names present (Stripe test credentials only in local/staging secret stores); apps build (`AC-072` clean-build passes first).
**Exit (release gate = PRD §10):** all P0 cases pass; P1 ≥ 95% pass with no open Sev1/Sev2 defects; AC-071 production smoke green; no test-to-prod data leakage (test DBs destroyed/rotated after runs).

**Defect severity:** Sev1 = money/stock/authz wrong (oversell, unvalidated confirm, cross-role data) — blocks release · Sev2 = core journey broken · Sev3 = cosmetic/usability.

## 4. Test Data Strategy

- **Fixtures (planned):** accounts B-1/B-2 (buyers), O-1 (verified), O-2 (unverified), O-3 (verified #2), A-1 (admin, seeded role); crops across all 6 categories; batches in every state (open, sold-out, dispatched, delivered, cancelled-pending-refund); orders/payments in every status combo (DATABASE §6 invariant table).
- **Builders over factories-of-record:** seed via the same services/APIs the app uses where feasible (auth users via BetterAuth signup; batches via operator service) so fixtures can't drift from real invariants; direct inserts only for historical payment rows.
- **Isolation:** fresh DB per suite run (or per-file reset); payment `tranId`s generated per run (uniqueness constraints make collisions visible, AC-043).
- **Secrets:** Stripe test credentials via CI/host env only; never committed fixtures with real keys.

## 5. Level Plans

### 5.1 Unit — business logic, validation, utilities, services

The existing server runner is Node's `node:test` through `tsx --test`; focused
review validation coverage uses that runner. Vitest remains the broader planned
unit/integration harness; do not add it solely for these cases.
Validators (password/qty/batch/crop payloads incl. boundaries AC-002/042), money rounding + total formula (TC-075/076), tranId format/uniqueness/≤30 chars (TC-077), district list = 64 unique entries (TC-078), status-transition matrix incl. illegal edges (TC-079), error-envelope mapping, stock-guard result interpretation (mocked model returning doc/null), deterministic AI intent/parser + escaped batch filter + bounded result cap (TC-091/092), grounded context, no-match, provider fallback, and Mongo-failure handling (TC-093…095), JWT payload handling with expired/tampered fixtures (TC-080), pagination math (`skip/totalPages` for total=0/9/10) (TC-081), list-match builder (single source for page+count, TC-082).

### 5.2 Integration (Vitest + test DB) — API, DB, auth, payment service
Endpoint contract pack per API-SPEC (envelope, codes, D-API-3); middleware matrix (401/403/isVerified — TC-011/012/013); DB ops: unique indexes reject duplicates (TC-074/018), reference existence (bogus cropId), cascades (TC-027…029), aggregations recomputed independently (TC-053/056/057), index presence (`getIndexes` audit); auth: signup sanitisation hook (TC-003), Google-role default via mocked provider profile **[build-time tactic]**; payment service with mocked Stripe events/API: matching paid event confirms (TC-048), webhook replay is idempotent (TC-045 companion), amount/currency/metadata mismatch does not confirm (TC-049), async failure/expiry (TC-050/051), duplicate webhook delivery changes stock once (critical case C-03).

### 5.3 E2E (Playwright) — journeys
Buyer: register→browse→details→order→gateway-redirect-boundary→tracking (TC-001/010/031…059 subset). Operator: register→banner→verify(via admin UI)→create batch→dispatch→deliver; cancel path (TC-005/013/014/021/027/029). Admin: crops CRUD, users verify, tables/chart (TC-017…020/057/058). Payment pages render correctly for success/fail/cancel fixtures (TC-048/050 page-level; money assertions at integration level). **Frontend-specific:** form errors/live totals (TC-002/041/042 UI half), loading skeletons under throttling (TC-067), empty states (TC-066), responsive projects at 360/768/1280 (TC-068), **route refresh on every dashboard route** (TC-010), **session persistence across reload + token refetch** (TC-010/011).

### 5.4 Security testing
401-missing/tampered/expired JWT (TC-011), 403 role matrix incl. operator-without-verified (TC-012/013), **role escalation**: profile payload role/isVerified tamper (TC-016), registration `admin` attempt (TC-003), IDOR probes: other buyer's order id, other operator's batch edit/orders (TC-024/030/054), public-endpoint scoping leak check (TC-064), invalid Stripe webhook signatures and signed amount/currency mismatch (TC-049/083), CORS foreign-origin preflight (TC-070), secret scan of bundle/repo (TC-070).

### 5.5 Critical business testing
See CRITICAL-TEST-CASES.md (C-01…C-08 = TC-045, 048, 049, 050, 051, 011, 012, 010 expansions). Core: concurrent last-kg race with parallel signed paid events (repeat ×20 runs to smoke out flakiness), duplicate webhook delivery, failed/expired sessions leave stock untouched, Checkout cancel redirect changes no state, post-hoc invariant audit (`availableKg ≥ 0`, sold = Σ paid qty).

## 6. Master Case Register (TC-001…090)

Preconditions/steps/expected for TC-001…074 are normative in `ACCEPTANCE-CRITERIA.md` under the matching AC ID; this register adds level + priority. TC-075…082 are defined in §5.1; TC-084…090 are the review cases below. TC-083 is expanded in `CRITICAL-TEST-CASES.md`.

| TC | Feature (AC ref) | Level | Pri |
|---|---|---|---|
| TC-001 | Buyer registration happy (AC-001) | E2E + Integration | P1 |
| TC-002 | Registration validation (AC-002) | Unit+E2E | P1 |
| TC-003 | Role sanitisation (AC-003) | Integration+Security | **P0** |
| TC-004 | Duplicate email (AC-004) | Integration | P1 |
| TC-005 | Operator registration + farmName (AC-005) | E2E | P1 |
| TC-006 | Login redirect (AC-006) | E2E | P1 |
| TC-007 | Wrong credentials generic (AC-007) | E2E+Integration | P1 |
| TC-008 | Google sign-in and role default (AC-008) | E2E | P1 |
| TC-009 | Return-to after login (AC-009) | E2E | P1 |
| TC-010 | Guards + reload safety (AC-010) | E2E | **P0** |
| TC-011 | JWT bearer + 401 (AC-011) | Integration+Security | **P0** |
| TC-012 | Role matrix 403 (AC-012) | Integration+Security | **P0** |
| TC-013 | Unverified operator gate (AC-013) | Integration+E2E | **P0** |
| TC-014 | Verify/unverify immediate (AC-014) | Integration+E2E | P1 |
| TC-015 | Profile update + navbar sync (AC-015) | E2E | P1 |
| TC-016 | Profile read-only tamper (AC-016) | Integration+Security | P1 |
| TC-017 | Crop create/list (AC-017) | E2E | P1 |
| TC-018 | Crop unique/category (AC-018) | Integration | P1 |
| TC-019 | Deactivate blocks batch (AC-019) | Integration | P1 |
| TC-020 | Delete guard (AC-020) | Integration+E2E | P1 |
| TC-021 | Batch create happy (AC-021) | Integration+E2E | P1 |
| TC-022 | Batch validation (AC-022) | Unit+Integration | P1 |
| TC-023 | Snapshot integrity (AC-023) | Integration | P1 |
| TC-024 | My-batches scoping (AC-024) | Integration | P1 |
| TC-025 | Edit rules (AC-025) | Integration | **P0** |
| TC-026 | Delete rules (AC-026) | Integration | P1 |
| TC-027 | Dispatch cascade (AC-027) | Integration | **P0** |
| TC-028 | Deliver + finality (AC-028) | Integration | P1 |
| TC-029 | Cancel cascade refund-pending (AC-029) | Integration | **P0** |
| TC-030 | Buyer list + summary (AC-030) | Integration | P1 |
| TC-031 | Home hero/6/motion (AC-031) | E2E | P2 |
| TC-032 | Grid/sold-out/responsive (AC-032) | E2E | P1 |
| TC-033 | Details content (AC-033) | E2E | P1 |
| TC-034 | 404 handling (AC-034) | E2E | P2 |
| TC-035 | Server search (AC-035) | Integration+E2E | P1 |
| TC-036 | Filters (AC-036) | Integration | P1 |
| TC-037 | Sorting (AC-037) | Integration | P1 |
| TC-038 | Pagination math (AC-038) | Integration | P1 |
| TC-039 | URL persistence/reset (AC-039) | E2E | P1 |
| TC-040 | Order gating roles/states (AC-040) | E2E+Integration | **P0** |
| TC-041 | Form + live total (AC-041) | E2E+Unit | P1 |
| TC-042 | Quantity boundaries (AC-042) | Unit+Integration+E2E | **P0** |
| TC-043 | Server total/order record (AC-043) | Integration | **P0** |
| TC-044 | No stock change pre-validation (AC-044) | Integration | **P0** |
| TC-045 | Oversell race (AC-045) | Integration (parallel) | **P0** |
| TC-046 | Sold-out derivation (AC-046) | Integration+E2E | P1 |
| TC-047 | Payment initiation (AC-047) | Integration (mocked) + staging smoke | **P0** |
| TC-048 | VALID confirm path (AC-048) | Integration (mocked) + staging | **P0** |
| TC-049 | Validation mismatch (AC-049) | Integration | **P0** |
| TC-050 | Fail path (AC-050) | Integration | **P0** |
| TC-051 | Cancel path (AC-051) | Integration | **P0** |
| TC-052 | Amount tamper (AC-052) | Integration+Security | **P0** |
| TC-053 | Buyer stats recompute (AC-053) | Integration | P1 |
| TC-054 | Orders filter/scoping (AC-054) | Integration+Security | **P0** |
| TC-055 | Payment history (AC-055) | Integration | P1 |
| TC-056 | Operator analytics (AC-056) | Integration | P1 |
| TC-057 | Admin analytics + chart (AC-057) | Integration | P1 |
| TC-058 | Admin tables (AC-058) | Integration+E2E | P1 |
| TC-059 | Buyer-visible cascades (AC-059) | E2E | P1 |
| TC-060 | AI grounded answer (AC-060) | Integration+E2E | P1 |
| TC-061 | AI no-match/off-topic (AC-061) | Integration | P2 |
| TC-062 | AI loading/failure (AC-062) | E2E (forced fail) | P1 |
| TC-063 | Server-only Groq (AC-063) | Inspection+Network | **P0** |
| TC-064 | Prefix + access smoke (AC-064) | Integration | P1 |
| TC-065 | Envelope/status contract (AC-065) | Integration | P1 |
| TC-066 | Toasts/modals/empty (AC-066) | E2E | P2 |
| TC-067 | Loading skeletons (AC-067) | E2E | P2 |
| TC-068 | Responsive + consistency (AC-068) | E2E visual | P1 |
| TC-069 | Navbar/footer completeness (AC-069) | E2E visual | P2 |
| TC-070 | Security config (AC-070) | Inspection+Security | **P0** |
| TC-071 | Production smoke (AC-071) | Staging/Prod E2E | **P0** |
| TC-072 | Clean build (AC-072) | CI job | **P0** |
| TC-073 | Seed + accounts live (AC-073) | Staging audit | **P0** |
| TC-074 | Data integrity (AC-074) | Integration (DB audit) | P1 |
| TC-075 | Money rounding/total formula | Unit | P1 |
| TC-076 | Money tamper invariants in totals | Unit | P1 |
| TC-077 | tranId format/uniqueness/length | Unit | P1 |
| TC-078 | District list = 64 unique | Unit | P2 |
| TC-079 | Transition matrix (all edge pairs) | Unit | **P0** |
| TC-080 | JWT verify fixtures (exp/iss/aud/kid) | Unit | P1 |
| TC-081 | Pagination math edge totals | Unit | P1 |
| TC-082 | List match-builder single-source | Unit+Integration | P1 |
| TC-083 | Stripe webhook settlement (AC-075, ADR-010) | Integration (signed event fixtures) + Stripe test-mode staging smoke | **P0** |
| TC-084 | Review input validation and rating/comment bounds (AC-078) | Unit | P1 |
| TC-085 | Review ownership and delivered+paid eligibility (AC-076/077) | Integration+Security | **P0** |
| TC-086 | One review per order under duplicate/concurrent submission (AC-079) | Integration+DB index | **P0** |
| TC-087 | Farm-wide average/count aggregation and zero-review state (AC-081) | Integration | P1 |
| TC-088 | Public review pagination, verified status, and buyer privacy (AC-080) | Integration+Security | **P0** |
| TC-089 | Buyer order-history reviewed state is batch-enriched (AC-076/082) | Unit+Integration | P1 |
| TC-090 | Responsive accessible review dialog and immediate success state (AC-082) | E2E | P1 |
| TC-091 | Deterministic product/category/price/district/month intent parsing, including stored Bangla names | Unit | P1 |
| TC-092 | Live batch search filters open/in-stock inventory and applies parsed constraints with a five-result cap | Integration + read-only existing-data smoke | **P0** |
| TC-093 | Structured AI response and linked batch cards contain only real search results; saved history restores snapshots | Integration + E2E | **P0** |
| TC-094 | No-match response is honest and does not call Groq | Unit + Integration | P1 |
| TC-095 | Mongo failure returns 503 without Groq; Groq outage preserves real product results via deterministic fallback | Unit + Integration | **P0** |
| TC-096 | General farming question bypasses batch search; chat card layout works on mobile and desktop | Unit + E2E | P1 |

## 7. Environments

| Env | Purpose | Data | Payment/AI |
|---|---|---|---|
| Local | Dev + unit/integration | Ephemeral test DB | Mocked Stripe/Groq clients |
| CI | PR gate: unit+integration+E2E(chromium) | Fresh DB per run | Mocked |
| Staging | Stripe test-mode E2E + webhook reachability | Seeded demo volumes | Stripe test credentials + test Groq key |
| Production | AC-071/073 smoke only | Live seed | Owner-approved payment mode and supported-country Stripe credentials |

## 8. Risks & Mitigations

- Stripe webhook delivery requires a reachable listener → use Stripe CLI locally and staging endpoint for test-mode E2E; integration uses signed event fixtures (TC-047/048 split).
- Groq quota during demo runs → mock in CI; staging key monitored; general-question error and product-search fallback are exercised separately (TC-062/095).
- Race-test flakiness → TC-045 repeats ×20 and asserts invariants, treats timing variance as data, not failures.
- BetterAuth version drift (adapter import paths, F-14) → pin versions; re-run TC-001…014 on any auth upgrade.
