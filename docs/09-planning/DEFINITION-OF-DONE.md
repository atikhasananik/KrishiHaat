# Definition of Done — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 |
| Rule | A feature/item is **done** only when every applicable line below is true. "Mostly works" = not done. |

## 1. Feature-Level Done (every user story / endpoint / page)

- [ ] **Acceptance criteria pass** — its AC IDs (ACCEPTANCE-CRITERIA.md) verified at the planned level (unit/integration/E2E per TEST-PLAN register), including failure conditions, not just the happy path.
- [ ] **Server enforcement** — rules enforced server-side (validators + service guards); client-only checks never stand alone (BR-003/004/010).
- [ ] **Tests added/updated** — new behaviour has tests at the TEST-PLAN level; changed behaviour updates existing tests; P0 paths (money/stock/authz) have integration coverage.
- [ ] **No regressions** — full unit+integration suite green; touched E2E journeys re-run green.
- [ ] **Error & empty states** — loading skeleton, empty state, and error panel/toast behave per DESIGN-DIRECTION §§17–19; no browser alerts; no console errors on the happy path.
- [ ] **Responsive** — verified at 360/768/1280px for the touched surface; no horizontal overflow.
- [ ] **Accessibility basics** — labels associated, focus visible, status not colour-alone, keyboard-operable controls (DESIGN §21).
- [ ] **Security review** — no secrets in code/client bundle; authz scoping intact (token-email predicates); money paths server-computed/validated (CODE-REVIEW-CHECKLIST).
- [ ] **Docs updated** — API-SPEC/AUTHENTICATION/etc. changed in the same branch if contracts changed; README touched when user-visible behaviour/packages change.
- [ ] **Env documented** — any new env var added to `.env.example` (names only) + this repo's README/setup notes.
- [ ] **Committed cleanly** — working increment on a feature branch, conventional message (GIT-WORKFLOW), merged via PR (even if self-reviewed solo: checklist run + recorded).

## 2. Milestone-Level Done

- All features in the milestone meet §1; milestone **Completion conditions** (ROADMAP.md) demonstrated live (demo steps executed, not just unit-green); sprint commit count audited against plan pace.

## 3. Release-Level Done (submission)

- [ ] PRD §10 release gate fully green (deployment, Stripe test-mode payment/webhook flow, Challenges 1–4, seed/accounts, hygiene, UX rules).
- [ ] Critical cases TC-010/011/012/045/048/049/050/051 pass on staging/prod-like env.
- [ ] Production: no CORS/404/504, reload-safe routes, logged-in never bounced to Login, Stripe webhook reachable on deployed server (AC-071).
- [ ] Seed volumes + Admin/Operator/User test accounts verified **on the live site** (AC-073).
- [ ] READMEs complete both repos (purpose, live URL, credentials, features incl. AI, packages); ≥20 client + ≥12 server meaningful commits verified by `git log --oneline | wc -l` per repo.
- [ ] `.env` files untracked; secret scan clean; Gemini key server-only (AC-063/070).

*Exceptions:* none for money/stock/authz/deployment lines. Cosmetic deferrals must be logged as known defects with severity ≤ Sev3 and owner sign-off — silence is not an exception.*
