# Git Workflow — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 |
| Repos | `krishihaat` (client) · `KrishiHaat-Server` (server) — separate histories, separate counters |
| Floors | **≥20 meaningful client commits · ≥12 meaningful server commits** at submission (assignment). Planned natural increments: ~23 / ~17 (ROADMAP) |

## 1. Branches

- `main` — always shippable; direct pushes only for docs-only fixes by owner.
- `feat/<milestone>-<slug>` — one per milestone slice (e.g. `feat/m2-auth-jwt`, `feat/m8-sslcommerz-callbacks`); `fix/<slug>`, `chore/<slug>`, `docs/<slug>` as needed.
- Keep branches short-lived (merge within the sprint); long-lived divergence is how the commit-count and integration risks (R-12) grow.

## 2. Commits — Meaningful, Never Artificial

A **meaningful commit** = one coherent, working increment a reviewer can understand and revert alone (a vertical slice: endpoint+test, page+data wiring, model+index+seed chunk, doc decision).

**Message format** (Conventional-Commits style):

```
<type>(<scope>): <imperative summary ≤72 chars>

[optional body: why, linked AC/FR IDs, decisions]
```

Types: `feat` `fix` `test` `refactor` `docs` `chore` `style`. Scopes: `auth, crops, batches, orders, payments, users, ai, home, batches-ui, dashboard, deps, ci`.

Examples (illustrative, not yet created):
- `feat(auth): add BetterAuth server with role-sanitising hook (AC-003)`
- `feat(batches): public list with server search/filter/sort + pagination`
- `fix(payments): make IPN+callback confirmation idempotent by tranId`
- `test(orders): boundary quantities at min/max/wrong-type`
- `docs(api): resolve prefix to /api/v1 (OD-1)`

**Prohibited:** empty commits, whitespace/touch-only commits, splitting one trivial line across commits to inflate count, committing broken builds, committing `.env`/secrets/`node_modules` (root + per-repo `.gitignore` guard this — verify with `git status` before every commit).

**Server repo bootstrap:** `KrishiHaat-Server` is not yet a git repository — M1's first commit is the scaffold + build fix (that commit is meaningful: it makes the skeleton runnable). Client repo has 1 existing commit (create-next-app) — it counts toward history but the project itself must add ≥20 *project* commits (plan targets project commits; don't lean on the template commit).

## 3. Pull Requests & Merges

1. Branch → commits → self-review with CODE-REVIEW-CHECKLIST (paste completed checklist in PR description; second reviewer when available).
2. CI/local gates before merge: typecheck, unit+integration suites for touched area, clean build (AC-072 for server changes).
3. **Merge commit (no squash)** so every meaningful commit survives in history for the count audit. Delete branch after merge.
4. Tag releases at milestone exits (`m2-auth`, …) — tags don't affect counts, aid demo rollback.

## 4. Counting & Audits

- Audit at each sprint exit: `git -C krishihaat log --oneline main | wc -l` and server equivalent; pace check vs SPRINT-PLAN (≥80% of planned cumulative → on track).
- If short: remedy is *smaller real slices next sprint* (split planned UI+API work into independently-working steps), never backfill noise commits (R-12 contingency).

## 5. Safety Rules

- Never force-push `main`; never rewrite published history to inflate/deflate counts.
- Secrets incidents (committed key): rotate the secret first, then remove from history with owner supervision — prevention via `.gitignore` + pre-commit `git status` check is the standard.
- Large binaries never committed (images go to the image host; screenshots for docs ≤ reasonable size or linked).
