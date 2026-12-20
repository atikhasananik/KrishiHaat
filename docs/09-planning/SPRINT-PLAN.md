# Sprint Plan — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 · Plan only |
| Cadence | 1-week sprints for a solo/small team (adjust dates, keep order + gates). Milestones M1…M12 from ROADMAP.md map onto 6 sprints; M10 (AI) deliberately parallels dashboard work. |
| Commit budget | Sprint exit check counts *meaningful* commits (GIT-WORKFLOW.md): client floor pace ≈4/sprint, server ≈2/sprint → totals clear 20/12 by M12 without artificial commits. |

## Sprint 0 — Foundation (M1)
- **Goal:** both apps build/run; persistence decision locked.
- **Backlog:** build-config fix (F-10) · env scaffolding + `.env.example` · health endpoint · error envelope/handler · DB connect + ADR-002 (Mongoose vs native) · folder skeletons · server `git init` + first commits.
- **Demo:** clean-clone build+start both apps; `/api/v1/health` 200.
- **Exit gate:** AC-072 green. Commits ≈ C2/S3.

## Sprint 1 — Identity & Catalogue (M2, M3, M4)
- **Goal:** accounts, roles, profiles, crops, verification gate.
- **Backlog:** BetterAuth config + hook sanitisation (TC-003) · JWT plugin + `lib/api`/`auth-client` · login/register/profile UI · guards+return-to · middleware matrix · crop module+admin UI · admin users + verify + banner.
- **Demo:** register buyer & operator → banner → admin verifies → operator gate opens; crop created → visible in API dropdown data.
- **Exit gate:** AC-001…018 (auth/crop scoped) green at integration level. Commits ≈ C4/S3 (cum. C6/S6).

## Sprint 2 — Supply & Discovery (M5, M6)
- **Goal:** batches exist, public buyside browses them (Challenges 1+3).
- **Backlog:** batch model/indexes + create/edit/delete/status + cascades (order predicates no-op until M7) · public list/detail APIs (match-builder) · Home + `/batches` + details UI (BatchCard/progress) · seed-lite (crops + 2 operators + few batches) for demos.
- **Demo:** operator publishes batch → appears on Home/batches → buyer searches/filters/pages with URL persistence.
- **Exit gate:** AC-021…039 green (buyer-list totals deferred to Sprint 3 re-run). Commits ≈ C5/S3 (cum. C11/S9).

## Sprint 3 — Money Path (M7, M8)
- **Goal:** pre-order → signed-webhook-confirmed Stripe payment → stock decremented, oversell-proof.
- **Backlog:** order create/totals/tranId · Checkout Session creation · raw-body signature verification + event idempotency · atomic payment/order/stock transaction + refund-pending paths · result pages · buyer tracking pages.
- **Demo:** Stripe test-mode payment and webhook on public staging URL end-to-end; parallel last-kg race shown at integration level.
- **Exit gate:** TC-045/048/049/050/051 green; AC-040…052. Commits ≈ C3/S4 (cum. C14/S13 — server floor already cleared).

## Sprint 4 — Dashboards & AI (M9, M10)
- **Goal:** role worklists + analytics + grounded assistant.
- **Backlog:** operator/admin dashboards + stats aggregations + chart · buyer payments page final · AI module + chat page (mocked-provider tests) · admin transactions/audit views.
- **Demo:** admin sees revenue chart reconcile with transactions; buyer asks assistant about mango in Dhaka → real batches answered.
- **Exit gate:** AC-053…063 green. Commits ≈ C5/S2 (cum. C19/S15).

## Sprint 5 — Hardening, Seed & Ship (M11, M12)
- **Goal:** full-suite green, demo data live, submission complete.
- **Backlog:** remaining E2E/security/responsive suites · defect fixes · full seed + invariant audits · prod deploy (env parity, CORS/trustedOrigins/Stripe webhook URL) · READMEs + commit audit · prod smoke (AC-071).
- **Demo:** examiner script walk-through on live URLs with test accounts.
- **Exit gate:** Definition-of-Done (release) all true. Commits ≈ C4/S2 (cum. **C23/S17** planned).

## Sprint Rules
1. **No mid-sprint scope adds** from the Optional list (PDF, BN toggle, dark mode, 2nd AI) — backlog only after Sprint 5 exit or by explicit swap with owner approval. Ratings/reviews have a specific owner-approved exception in ADR-015; that approval does not open the optional backlog.
2. **Demo > status:** each sprint ends with the listed demo running on a clean DB; "works on my seed" without the gate tests = not done.
3. **Carry-over:** unfinished items move forward *with their milestone gate* — gates are not waived to protect dates; scope is cut from the Optional list first, never from [Required] ACs.
4. **Docs ride along:** behaviour-changing commits update the matching doc (API-SPEC/ADR) in the same branch.
