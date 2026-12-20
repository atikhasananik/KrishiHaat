# ADR-013: Direct Browser-to-Express Authentication

## Status

**Superseded by ADR-014** (owner-confirmed 20 Dec 2026)

| Field | Value |
|---|---|
| Status | **Superseded by ADR-014** |
| Date | 20 Dec 2026 |
| Supersedes | ADR-009 production same-origin proxy routing |
| Related | ADR-003 (BetterAuth + JWT), ADR-012 (Google OAuth) |

## Context

The deployed production topology sends browser authentication requests directly
to the Express backend. The checked-in ADR-009 instead described routing
browser requests through a Next.js same-origin rewrite. The Better Auth
`socialProviders.google` configuration is conditional on the server runtime
having both OAuth variables; if they are missing from the backend deployment,
Better Auth reports `Provider not found`.

The production frontend/API site relationship has not yet been confirmed.
Direct cross-origin requests require credentialed CORS and browser-accepted
session cookies; unrelated sites may be subject to third-party-cookie
restrictions.

## Decision

- Keep one Better Auth instance in the Express server, mounted at
  `/api/v1/auth/*`; do not create a client-side or duplicate server instance.
- Use direct browser-to-Express routing in production.
- Set client `NEXT_PUBLIC_BETTER_AUTH_URL` and server `BETTER_AUTH_URL` to the
  public Express HTTPS origin (origin only, without `/api/v1/auth`).
- Set server `CLIENT_URL` to the exact frontend origin. It is the Better Auth
  `trustedOrigins` entry and credentialed CORS allowlist.
- Set client `API_ORIGIN` to the public Express origin for server-side reads
  and Proxy session lookups, or allow the existing fallback to
  `NEXT_PUBLIC_BETTER_AUTH_URL`.
- Keep OAuth variables server-only, preferring
  `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET`. For compatibility
  with previously documented names, also accept `GOOGLE_CLIENT_ID` and
  `GOOGLE_CLIENT_SECRET`. Production startup fails clearly unless one complete
  pair is present, so Google cannot silently disappear from the provider
  registry.
- The authorized Google redirect URI is
  `<Express origin>/api/v1/auth/callback/google`.
- Keep Better Auth's installed cookie defaults until the production site
  relationship is confirmed. Do not add cross-subdomain cookies or alter
  `SameSite` merely to mask a deployment mismatch.

## Consequences

- Missing backend OAuth configuration causes a clear production startup
  failure instead of a later `Provider not found` loop.
- A new backend deployment is required after setting/changing its environment.
  The frontend must also be rebuilt if its public backend URL changes.
- If frontend and backend are unrelated sites and the browser blocks the
  session cookie, direct routing may not provide reliable browser sessions.
  Resolve the domain/site architecture explicitly before changing cookie
  policy; ADR-009 remains the documented alternative.
