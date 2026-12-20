# ADR-009: Same-Origin API Proxy (Browser Talks Only to the Next.js App)

## Status

**Accepted** (owner-approved 20 Dec 2026 — "fix this" after the production Google-login failure). Supersedes the C40 fail-open proxy workaround and the cross-site cookie configuration in ADR-003's deployment notes.

| Field | Value |
|---|---|
| Status | **Accepted** (owner-approved 20 Dec 2026) |
| Date | 20 Dec 2026 |
| Amends | ADR-001 (two deployables stay; the browser-facing URL becomes the client) · C40 in `DESIGN-DIRECTION.md` §27 |
| Related | ADR-003 (BetterAuth + JWT), ADR-007 (AI chat) |

## Context

The two deployables were hosted as **different sites**: client on `*.vercel.app`, Express API on a second `*.vercel.app`. Because `vercel.app` is on the public suffix list, those hosts are not the same site, so the browser treated every Better Auth cookie as **third-party**:

- the session cookie (host-scoped to the API) was never visible to `src/proxy.ts`, which therefore ran fail-open (C40);
- users could finish an OAuth round trip and still land logged-out, so they retried;
- OAuth `state` is single-use (a `verification` row, 10-minute expiry). A retry that replays the previous `code`/`state` — browser Back, refresh, or a second attempt — fails with `state_mismatch: verification not found`, which surfaced as a raw API error page and looked like "Google login is broken in production".

Reproduced locally: replaying one callback twice yields exactly that error, while the state row itself is written and found normally — the DB layer was never at fault.

## Problem

Make authenticated production usage work without third-party cookies, without weakening auth, and without adding a service.

## Decision

**Serve the API under the client's own origin with a Next.js rewrite, and make the client origin the single public auth origin.**

1. `next.config.ts` gains a rewrite when `API_PROXY_TARGET` is set:
   `/api/v1/:path* → ${API_PROXY_TARGET}/api/v1/:path*`.
   Unset (local dev) ⇒ no rewrite; the client keeps calling `http://localhost:8000` directly.
2. In production the browser origin is the **client**, so:
   - client `NEXT_PUBLIC_BETTER_AUTH_URL` = the client origin (e.g. `https://krishihaat.vercel.app`),
   - server `BETTER_AUTH_URL` = **the same client origin** (OAuth `redirect_uri` and session cookie now belong to the site the user is on),
   - server `CLIENT_URL` = the same origin (CORS + `trustedOrigins`),
   - Google Console authorised redirect URI = `<client origin>/api/v1/auth/callback/google`.
3. Server-side code never routes through the public proxy: `API_ORIGIN` (server-only env) lets RSC fetches (`src/lib/api/server.ts`) and `src/proxy.ts` reach Express directly.
4. `src/modules/auth/auth.ts` warns at boot when `BETTER_AUTH_URL` and `CLIENT_URL` origins differ — that mismatch is the signature of a silent login loop.

## Alternatives Considered

| Alternative | Rejected because |
|---|---|
| Keep two sites + `SameSite=None; Secure` cookies | Already in place; blocked by third-party cookie policies in Safari/Firefox and increasingly Chrome; `proxy.ts` stays unable to see the session. |
| Custom domain + `advanced.crossSubDomainCookies` | Requires owning DNS and a paid/registered domain; more moving parts than a rewrite for this assignment. |
| `oAuthProxy` plugin | Built for preview deployments whose callback URL changes; does not solve third-party session cookies for real users. |
| `storeStateStrategy: "cookie"` | The state cookie is the thing cross-site browsers drop; that is why `skipStateCookieCheck` was needed. |
| Single Express app serving the Next build | Contradicts ADR-001 (two deployables) and the assignment's grading of a separate API app. |

## Consequences

**Positive**

- Cookies are first-party: the session survives navigation, `proxy.ts` sees the cookie again and can enforce role routing (C40's fail-open becomes a fallback, not the normal path).
- OAuth starts and ends on one origin: no cross-site state/cookie class of failure, and a replayed callback now lands on `/login?error=state_mismatch` with a plain-English retry hint (server `onAPIError.errorURL` → client `/login`).
- CORS stops mattering for the browser; one public origin to register with Google.

**Negative / risks**

- Every API call takes one extra hop (Vercel proxy → Express). Acceptable; both are serverless.
- `API_PROXY_TARGET` is read at build time — changing it needs a redeploy.
- If `BETTER_AUTH_URL` is left pointing at the API host, the callback sets its cookie on the wrong origin; the boot warning exists to catch exactly that.
- `NEXT_PUBLIC_BETTER_AUTH_URL` must be the client origin, not the API's.

## Deployment checklist (Vercel)

| Where | Variable | Value |
|---|---|---|
| Client | `NEXT_PUBLIC_BETTER_AUTH_URL` | client origin, https, no trailing slash |
| Client | `API_PROXY_TARGET` | Express deployment origin (e.g. `https://<api>.vercel.app`) |
| Client | `API_ORIGIN` | same Express origin — required for server-side RSC and Proxy lookups to bypass the public rewrite |
| Server | `BETTER_AUTH_URL` | **same client origin** |
| Server | `CLIENT_URL` | same client origin |
| Google Console | Authorised redirect URI | `<client origin>/api/v1/auth/callback/google` |

Local dev needs no change: neither `API_PROXY_TARGET` nor `API_ORIGIN` is set, so the browser calls `http://localhost:8000` directly and the Proxy uses that local API origin. Production must set `API_ORIGIN`; if it is missing or the API is unavailable, the UX-only Proxy fails open instead of redirecting a valid session to login.

## References

- `next.config.ts` (`rewrites`) · `src/lib/api/server.ts`, `src/proxy.ts` (direct-origin reads) · `src/lib/auth/auth-client.ts`
- `../KrishiHaat-Server/src/modules/auth/auth.ts` (`onAPIError.errorURL`, origin-mismatch warning)
- `docs/07-design/DESIGN-DIRECTION.md` §27 register C40/C41 · `docs/04-architecture/ARCHITECTURE.md` (deployment topology)
