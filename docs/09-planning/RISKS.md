# Risk Register — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 · Review at each sprint boundary |
| Scale | Probability/Impact: H/M/L. "Trigger" = earliest observable signal. |

| ID | Risk | P | I | Mitigation (planned) | Contingency / trigger |
|---|---|---|---|---|---|
| R-01 | **Persistence-layer decision conflict** (brief: Mongoose; owner: native driver) — examiner deduction or late rework | H | M | Decide in M1 before data code (ADR-002); isolate layer behind `models/` so switch is local (ARCHITECTURE conflict box) | Trigger: M1 exit without ADR → block M3. Fallback: implement chosen layer only; document rationale in README |
| R-02 | **BetterAuth version drift** (adapter import paths, JWT plugin shape, minPasswordLength default 8 vs assignment ≥6) | H | H | Pin versions at M1; M2 explicitly sets `minPasswordLength:6`, hook sanitisation (F-16/17/20); re-run TC-001…014 on upgrades | Trigger: auth test failures at install → follow *installed* version docs, adjust config, record in AUTHENTICATION.md |
| R-03 | **Next 16 breaking changes** (async params/searchParams, Proxy rename) vs course patterns | H | M | Local bundled docs are source of truth (SRC-01…07); no Proxy-dependent auth (F-05) | Trigger: typecheck failures on params → fix props first in M2/M6 spikes |
| R-04 | **Express 5 semantics** (async error forwarding, routing changes) | M | M | Central error handler, returned promises only (F-23); integration tests from M1 | Trigger: hung requests in tests → audit unreturned promises |
| R-05 | **Logged-in reload bounces to Login** (named 0-mark trap; optimistic guards/Proxy/stale session) | M | H | Guards wait for session resolution; cookieCache disabled/short (F-18); TC-010 in every sprint gate | Trigger: any reload redirect in E2E → stop, fix guard before new features |
| R-06 | **Stripe webhook unreachable or signature misconfigured** breaks payment settlement | M | H | Public HTTPS staging; Stripe CLI test forwarding; raw-body signature test | Trigger: test event is rejected or not delivered → verify endpoint, raw-body parser, and webhook secret |
| R-07 | **Oversell / double-confirmation race** | L | H | Atomic decrement + partial-unique VALID + conditional transitions (F-26, INDEXES §5/7); TC-045 ×20 | Trigger: any invariant violation in TC-045 → freeze money work until root-caused |
| R-08 | **Server build emits nothing** (`noEmit` vs `dist/server.js`) | H | M | M1 build-config fix gated by AC-072 clean-clone test | Trigger: first prod-like build fails → apply tsconfig.build or tsx runtime same sprint |
| R-09 | **Gemini limits/model drift** (429s, key-type rejection, API surface changes F-36/38) | M | M | Server-only key, capped context/output, mocked CI tests, friendly-error path tested (TC-062) | Trigger: demo-day 429s → reduce grounding payload; never expose key client-side as a shortcut |
| R-10 | **CORS/cookie cross-origin auth failures** (Vercel ↔ API host) | M | H | Allowlist + trustedOrigins parity checklist (AC-070); staging smoke in Sprint 3, not Sprint 5 | Trigger: credentialed requests blocked in staging → fix before M9 dashboards |
| R-11 | **Seed/demo inconsistency** (broken arithmetic/statuses undermine examiner trust) | M | M | Seed via services; invariant audits in M11 (AC-073/074) | Trigger: audit query mismatches → reseed from script, never hand-patch prod data |
| R-12 | **Commit-count shortfall** (20 client / 12 server) at submission | M | H | Sprint-paced natural increments (23/17 planned); audit at each sprint exit (SPRINT-PLAN) | Trigger: pace <80% at Sprint 3 → split upcoming work into smaller *working* increments (never empty/artificial commits) |
| R-13 | **Scope creep from Optional list** (PDF, BN toggle, dark mode…) starving required work | M | M | Optional backlog frozen until release gate (SPRINT-PLAN rule 1); ratings/reviews alone have the explicit ADR-015 approval; DoD blocks "done" claims | Trigger: any other optional item started pre-Sprint-5 without swap approval → revert to backlog |
| R-14 | **Design similarity** to course/inspiration projects → 0 marks | L | H | Original identity (§07-design); competitor research used at pattern level only | Trigger: review flags copied layout/copy → redesign section before merge |
| R-15 | **Single-developer bus factor / time overrun** | M | M | Dependency-ordered milestones; gates protect money/auth correctness first; AI parallelised (M10) | Trigger: Sprint 3 slips → descope order: Optional → AI second-source niceties → never P0 ACs |
