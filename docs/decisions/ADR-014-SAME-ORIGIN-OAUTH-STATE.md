# ADR-014: Same-Origin OAuth State and API Proxy

## Status

**Accepted** (owner-confirmed 20 Dec 2026)

| Field | Value |
|---|---|
| Status | **Accepted** |
| Date | 20 Dec 2026 |
| Supersedes | ADR-013 |
| Re-adopts | ADR-009 same-origin proxy routing |
| Related | ADR-003 (BetterAuth + JWT), ADR-012 (Google OAuth) |

## Context

Production uses `https://krishihaat-lemon.vercel.app` for Next.js and
`https://krishi-haat-server-tau.vercel.app` for Express. Separate `*.vercel.app`
hosts are separate sites. Better Auth 1.7.30's stateful OAuth flow stores
state in MongoDB and also requires a signed `state` cookie. The reported
`state_security_mismatch` is thrown after the database record is found and its
embedded state matches, when the signed cookie is missing or does not validate
to the callback state. Direct cross-site browser requests can prevent the
host-only state cookie from being persisted or returned. Browser DevTools
confirmation remains required to distinguish a blocked cookie from an
overwritten state cookie.

## Decision

- Route browser `/api/v1/*` traffic through the Next.js frontend origin using
  the existing external rewrite to Express. This includes OAuth initiation and
  the Google callback.
- Set client `NEXT_PUBLIC_BETTER_AUTH_URL` to
  `https://krishihaat-lemon.vercel.app`; set `API_PROXY_TARGET` and
  server-only `API_ORIGIN` to `https://krishi-haat-server-tau.vercel.app`.
- Set backend `BETTER_AUTH_URL` and `CLIENT_URL` to
  `https://krishihaat-lemon.vercel.app`. Keep `BETTER_AUTH_SECRET` stable and
  server-only; Google credentials remain on Express.
- Register
  `https://krishihaat-lemon.vercel.app/api/v1/auth/callback/google` in Google
  Cloud Console. Retain the localhost callback for development.
- Keep Better Auth's database-backed state strategy, state-cookie validation,
  and default Secure, HttpOnly, SameSite=Lax, Path=/, host-only cookie
  attributes. Do not configure `crossSubDomainCookies`, bypass state checks,
  or add an OAuth proxy plugin.
- Keep local development direct to `http://localhost:8000`; no proxy target is
  set locally.

## Consequences

- OAuth state and session cookies are first-party on the frontend origin while
  the Express server remains the sole Better Auth instance and API boundary.
- A production client deployment is required after setting the public auth
  URL and `API_PROXY_TARGET`; backend environment changes also require a
  backend deployment.
- The production callback, state cookie `Set-Cookie`, and callback `Cookie`
  request header must be verified in a browser before declaring end-to-end
  OAuth fixed. Inspect cookie attributes/presence only; never share cookie
  values.
