# Code Review Checklist — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 · Run on every PR (self-review minimum solo; paste ticked copy into PR description) |

## Correctness
- [ ] Change maps to named AC/FR IDs; behaviour matches API-SPEC/DATABASE contracts exactly.
- [ ] Server re-validates everything (types, enums, ranges, dates, districts); client checks are UX-only mirrors.
- [ ] Money is server-computed; no client amount/price/total is trusted anywhere (BR-004).
- [ ] State transitions only legal edges; conditional updates used where races exist (stock, status, edit-total).
- [ ] Async paths await/return promises (Express 5 crash trap, F-23); no unhandled rejections.
- [ ] Error paths tested (failure conditions), not just happy path.

## Security & Authorization
- [ ] Route guard correct per endpoint matrix (401 vs 403 semantics, `isVerified` for operator writes).
- [ ] Ownership predicate present in every scoped query (`buyerEmail`/`operatorEmail` from token, never body/params).
- [ ] Role/`isVerified`/identity fields cannot be set by client payloads (profile, signup, batch create).
- [ ] No secrets in code, client bundle, logs, or test fixtures; env names only in `.env.example`.
- [ ] Payment: confirmation only via signed Stripe webhook with session/order/amount/currency match; browser redirects treated as untrusted hints.
- [ ] Redirect targets allowlisted (return-to, payment results); no open-redirect via query params.
- [ ] XSS: user content escaped/rendered safely; no `dangerouslySetInnerHTML` with user data without justification.

## Data & Performance
- [ ] Indexes exist for new query shapes; queries are scoped/sorted/paginated server-side (no full-collection fetches to client).
- [ ] Aggregations run server-side with scope-first `$match`; no client-side stat computation.
- [ ] No N+1 patterns introduced (batch lookups vs per-row queries); `select` only needed fields on list endpoints.
- [ ] Unique constraints respected (crop name, tranId, VALID-payment partial index) with duplicate-key → proper status mapping.

## Frontend / UX
- [ ] Loading skeleton + empty state + error panel present for new data surfaces.
- [ ] Forms: labels bound, errors inline under fields, submit pending/disabled state, server errors mapped to fields.
- [ ] Responsive at 360/768/1280; touch targets ≥44px; dashboard tables become cards on mobile.
- [ ] A11y: focus visible, keyboard path works, status not colour-alone, alt text present, reduced-motion respected.
- [ ] Toasts (no alerts), confirmation modals for destructive actions, copy matches DESIGN-DIRECTION voice/tokens (no ad-hoc colours/spacing).

## Tests & Docs
- [ ] Tests at planned level(s) added/updated and green (unit/integration/E2E per TEST-PLAN); P0 paths covered.
- [ ] Docs updated in-branch if contracts/behaviour changed (API-SPEC, AUTHENTICATION, DATABASE, ADRs).
- [ ] README/env-example touched if packages, env vars, or user-visible behaviour changed.

## Commit Hygiene
- [ ] Commits are meaningful working increments with conventional messages; no artificial/empty commits.
- [ ] No `.env`, `node_modules`, build output, or secrets in the diff (`git status` clean of unintended files).
- [ ] Branch is short-lived and based on current `main`; merge method = merge commit (no squash).
