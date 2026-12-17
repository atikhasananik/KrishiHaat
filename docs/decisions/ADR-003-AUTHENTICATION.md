# ADR-003: BetterAuth Sessions + JWT Bearer for API Authorization

## Status

**Accepted** (assignment-mandated stack; configuration details per AUTHENTICATION.md)

| Field | Value |
|---|---|
| Status | **Accepted** (assignment-mandated stack; configuration details per AUTHENTICATION.md) |
| Date | 17 Dec 2026 |

## Context

KrishiHaat needs email/password + Google auth, three roles with server-enforced permissions, operator verification gating, and Challenge 2's JWT bearer + role-middleware pattern between the Next.js client and the separate Express server (RESEARCH F-14…F-22).

## Problem

How do browser UI authentication and API authorization share one identity system without trusting the client, expiring sessions wrongly on reload (the assignment's named trap), or letting clients self-assign privileged roles?

## Decision

1. **BetterAuth hosted on the Express server** with the MongoDB adapter: cookie sessions (`session_token`) drive the client UI (`useSession`); Google via `socialProviders.google`; `users` collection renamed via `modelName`.
2. **JWT plugin for APIs:** client obtains short-lived JWTs (15-min default, EdDSA, iss/aud = baseURL, payload `{id,email,role}` via `definePayload`, F-22) and sends `Authorization: Bearer …` on protected calls. `verifyToken` verifies via JWKS (`/api/v1/auth/jwks`, kid-refetch on rotation); role middlewares then **re-load role/isVerified from DB** — claims are advisory.
3. **Role sanitisation server-side:** `additionalFields` with `isVerified` server-owned (`input:false`) and a user-create `before` hook forcing `role ∈ {user,operator}` (else `user`) + `isVerified=false` (F-16/F-17).
4. **Boundary:** client guards (incl. any Next Proxy optimistic checks, F-05) are UX redirection only; Express middlewares are the sole authorization authority (F-40). Session cookieCache disabled/short so revocation is prompt (F-18).

## Alternatives Considered

| Alternative | Why rejected |
|---|---|
| JWT-only (no BetterAuth sessions) | Assignment mandates BetterAuth; hand-rolled JWT issuance re-implements password/session security poorly (F-39). |
| Session-cookie-only APIs (no JWT) | Fails Challenge 2 explicitly (bearer token + verifyToken/role middlewares are required deliverables). |
| Bearer plugin instead of JWT plugin | Docs direct JWT-token needs to the JWT plugin (F-21); bearer-cookie flavour doesn't produce JWKS-verifiable tokens for the middleware pattern. (Revisit only if installed-version docs say otherwise.) |
| Client-side role checks as security | Categorically rejected (F-40; AC-012 proves server 403s). |
| localStorage-persisted JWT | **[Recommendation rejected]** XSS-exfiltratable; memory-scoped token refetched from session survives reloads safely (AC-010). |

## Reasons for the Decision

- Matches all three mandates simultaneously: BetterAuth (Main), JWT+middlewares (Challenge 2), Mongo adapter (data).
- JWKS verification is stateless and cache-friendly; DB re-read closes the ≤15-min stale-role window (e.g. unverification takes effect immediately, AC-014).
- Hook sanitisation makes registration-role escalation structurally impossible (AC-003) including the Google path.

## Advantages

- One identity source of truth; sessions for UX, JWTs for APIs — each doing what it's best at (F-21/F-22 docs' own framing).
- Reload safety achievable deterministically (session resolves → token refetched → APIs pass).
- Revocation/logout semantics clear with cache disabled.

## Disadvantages

- Two credential artifacts to manage (cookie + JWT lifecycle, refresh-on-401 logic) — more client complexity (`lib/api.ts` owns it).
- 15-minute token expiry guarantees periodic refetch churn; bugs here surface as random 401s (mitigated: AC-011 retry-once design).
- `jwks` plugin collection + auth collections sit outside the five — accounting must be explained to the examiner (assignment explicitly excludes them).

## Consequences

- AUTHENTICATION.md config table is normative (incl. `minPasswordLength:6` override vs library default 8, F-20 — a deliberate spec-over-default choice).
- Any change to token lifetime/payload requires re-running TC-011/012 and a docs update here.
- Next Proxy, if adopted, stays optimistic-only; superseding this ADR is required before any authz moves client-side.
