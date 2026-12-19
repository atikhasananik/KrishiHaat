# ADR-005: Env-Derived Super Admin with Exclusive Role-Change Rights

## Status

**Accepted** (owner-approved 18 Dec 2026: super admin identified by server env email; only the super admin may change roles)

| Field | Value |
|---|---|
| Status | **Accepted** (owner-approved 18 Dec 2026) |
| Date | 18 Dec 2026 |

## Context

Admins could list users and verify operators, but nobody could change an account's role after registration (e.g. promote a Buyer to Operator, or grant Admin). The owner also requires a distinct "super admin" tier protecting the platform owner account itself. Hard invariants constrain the design: exactly 3 stored roles (`user`/`operator`/`admin`), exactly 5 application collections, role/`isVerified` always reloaded from DB per request, and no secrets in the client bundle.

## Decision

1. **Env-derived identity, no schema change.** `SUPER_ADMIN_EMAIL` (server `.env` only) is matched case-insensitively against the DB-loaded user's email in `verifyToken` (`isSuperAdminEmail`, `src/types/auth.ts`). The super account's effective role is always `admin`; its stored role stays `admin` (registration hook assigns it for this email only; pre-existing accounts were flipped once, ADR bootstrap — 18 Dec 2026 verified already `admin`). No fourth role value, no new field, no collection.
2. **Exclusive capability.** `PATCH /api/v1/admin/users/:id/role` (`verifyToken` → `requireSuperAdmin` → service re-checks) is the only role-change path. Regular admins keep verify/unverify only and receive 403 here.
3. **Untouchable accounts.** The super admin account's role can never be changed (403), and no actor can change their own role (400) — lockout of the platform owner is structurally impossible while the env var is set. Unset env ⇒ no super admin exists (fail-closed).
4. **Clean-slate transition.** A role change sets `role` and resets `isVerified: false`: a promoted operator must be verified before publishing (BR-021), and stale verification never leaks across roles.
5. **UI disclosure without privilege leakage.** `GET /admin/users` returns `isSuperAdmin` per DTO plus `currentUserIsSuperAdmin` for the actor, so the client can show/hide controls — but the server re-derives everything from the DB row; hiding controls is UX only.

## Alternatives Considered

| Alternative | Why rejected |
|---|---|
| Stored fourth role `super_admin` | Largest blast radius: `normalizeRole`, JWT payload, proxy segments, stats aggregations and badges all gain a role; conflicts with the 3-role model in AUTHORIZATION §1 |
| Hardcoded email in server source | Rotating the owner account needs a code deploy; env already exists for exactly this class of config |
| Any admin may change any role (super account untouchable) | Owner chose stricter separation: admin-granting power concentrates in one accountable account |
| DB boolean flag (`isSuperAdmin` field) | Stale-able, needs backfill/migration discipline, and duplicates what the env match already guarantees |

## Consequences

- Rotating the super admin = change one env var (+ ensure the new account's stored role is/becomes `admin` via the hook on registration). Old account immediately loses super rights (keeps whatever stored role it has).
- Removing the env var disables role changes platform-wide until restored — availability trade-off accepted for a fail-closed security posture.
- The changed user's existing JWTs carry advisory role claims only; `verifyToken` reloads from DB, so API access follows the new role immediately, and dashboard routing follows on next navigation (`get-session` reads the DB user).
