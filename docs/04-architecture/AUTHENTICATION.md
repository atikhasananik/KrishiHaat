# Authentication — KrishiHaat

| Field | Value |
|---|---|
| Stack | BetterAuth (server-hosted, MongoDB adapter) + JWT plugin · SRS FR-043…059 · Research F-14…F-22 |
| Status | Design. Exact option/hook shapes must be re-verified against the **installed** BetterAuth version at build (docs drift: Register warnings). |

## 1. Topology & Boundaries

```
Browser ──session cookie + BetterAuth client (same-origin)───────────────▶ Next.js /api/v1/auth/*
Next.js ──external rewrite───────────────────────────────────────────────▶ Express /api/v1/auth/*
Browser ──Bearer JWT + credentials───────────────────────────────────────▶ Next.js /api/v1/*
Next.js ──external rewrite───────────────────────────────────────────────▶ Express protected APIs
Express ──JWKS (local/remote)──▶ verifyToken middleware
```

| Concern | Client owns | Server owns |
|---|---|---|
| Passwords | Collect + inline rules only | Hashing (BetterAuth), storage, verification (F-16 via config) |
| Session | Hold cookie (browser-managed), read `useSession` for UI | Session records, expiry/refresh/revocation |
| JWT | Fetches token, attaches Bearer, retries once on 401 after refetch | Signing keys (plugin `jwks` store), JWKS endpoint, verification |
| Secrets | **None** (ImgBB public key + public URLs only) | All (§5 env list) |

**Frontend route protection is not authentication security** — it is UX redirection. The API trusts only (a) BetterAuth session for `/api/v1/auth/*` and (b) JWKS-verified JWT + DB role lookup for custom APIs (F-40). In production the browser stays on the client origin and Next rewrites `/api/v1/*` to Express (ADR-014); in local development it calls Express directly. Better Auth's client includes credentials by default, and `lib/api/client.ts` explicitly sets `credentials: "include"` for API calls.

## 2. BetterAuth Server Configuration (responsibilities)

The `auth` instance (single home: `modules/auth/auth.ts`, FOLDER-STRUCTURE) shall configure:

| Option | KrishiHaat setting | Why / source |
|---|---|---|
| `database` | `mongodbAdapter(db, { client })` — shared `MongoClient` with the app; `client` passed so adapter uses transactions on replica sets (F-14). Version-appropriate import (`@better-auth/mongo-adapter` current vs `better-auth/adapters/mongodb` older — pin first). | One Mongo deployment serves auth + app collections |
| `baseURL` | Explicit public auth origin per environment (`BETTER_AUTH_URL`): `http://localhost:8000` locally; the **frontend HTTPS origin** in production (ADR-014), proxied to Express | First-party cookie origin, OAuth callback host, and JWT iss/aud correctness (F-19/F-22) |
| `basePath` | **`/api/v1/auth`** (explicit override — library default is `/api/auth`; set it so auth sits under the versioned `/api/v1` prefix) | Mount handler there (API-SPEC §3); JWKS therefore at `/api/v1/auth/jwks` |
| `trustedOrigins` | `[CLIENT_URL]` where `CLIENT_URL` is the exact frontend origin in both environments (`http://localhost:3000` locally). Static list preferred; wildcards only if preview domains are real. | Browser calls (F-19); must match CORS allowlist (AC-070) |
| `secret` | `BETTER_AUTH_SECRET` env (32-byte random, `openssl rand -base64 32` per docs); unset-in-prod throws — fail fast at boot | Signing/encryption (F-19) |
| `emailAndPassword` | `enabled:true`; ⚠️ **`minPasswordLength: 6`** to match assignment (library default is 8 — F-20); composition (upper+lower) enforced client-side per brief + **[Recommendation]** server-side in hook/validator mirror (SRS FR-044) | AC-002 |
| `socialProviders.google` | Configure `clientId` and `clientSecret` from `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET`; the server also accepts the documented legacy aliases `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Production requires one complete pair. Google signups default to role `user` through the same registration sanitiser. | AC-008 |
| `user.modelName` | `"users"` | Assignment's collection name is `users` (BetterAuth default table is `user` — rename to keep exactly-5 accounting clean) |
| `session` | Defaults kept (7-day expiry, 1-day `updateAge`); **`cookieCache` enabled — `strategy:"jwt"`, `maxAge:300`** (owner direction, 20 Dec 2026; supersedes the previous ≤60s recommendation): `get-session` is served from the signed `session_data` cookie without a DB hit for up to 5 min, then refreshes from MongoDB. UI-visible profile/role state can lag ≤5 min (F-18 caveat) — API authorization always reloads role/`isVerified` from DB per request, so revocation lag never affects access decisions; sign-out clears both cookies immediately | AC-010 |
| `plugins` | `jwt()` with `definePayload` → `{ id, email, role }` (docs example shape, F-22); defaults otherwise (Ed25519, 15-min expiry, iss/aud=baseURL) | Challenge-2 tokens |
| Rate limiting | Leave production default **on** (F-19 `rateLimit`: enabled in prod, window/max defaults) | Brute-force mitigation (F-24/F-39) |

Index note (F-15): adapter builds unique/index indexes asynchronously at startup — duplicate-email guarantees (AC-004) hold only after build; don't seed auth users in the first seconds after a cold DB creation without checking index readiness.

## 3. Additional Fields & Registration Sanitisation (critical)

`user.additionalFields` (F-16): each field = `{type, required, defaultValue, input, returned}`. KrishiHaat fields:

| Field | Type | Required | `input` | `returned` | Notes |
|---|---|---|---|---|---|
| `role` | enum `["user","operator","admin"]` | false | **true** (choice must flow from register form) | true | ⚠️ Sanitised by hook (§3.1) — client choice is never trusted |
| `phone` | string | true* | true | true | *Enforced by our validator layer; BetterAuth `required` alone is insufficient for profile completeness — validate in signup wrapper/hook |
| `district` | string | true* | true | true | Must be ∈ 64-list — hook/validator check (FR-089) |
| `address` | string | false | true | true | May be completed later via profile |
| `farmName` | string | false | true | true | Required **iff** role=operator — hook/validator conditional check |
| `isVerified` | boolean | false | **false** | true | Server-owned: always starts false (hook-forced); only Admin verify endpoint flips it |

### 3.1 Sanitisation hook (design decision)

A `databaseHooks.user.create.before` hook (F-17) shall, **idempotently and without side-effects** (transaction retries may re-run it):
1. Force `role`: keep `operator` only if input was exactly `operator`; everything else (incl. `admin`, missing, junk) ⇒ `user`.
2. Force `isVerified = false`.
3. Reject (throw `APIError("BAD_REQUEST", …)` per docs pattern) when: operator without farmName; district ∉ 64-list; password already failed library checks upstream.
4. Never send email/external calls from `before` — use `after` if ever needed.

This satisfies BR-033/AC-003 even if a client submits crafted payloads.

## 4. JWT Issuance & Verification

**Issuance (client):** after session login, `authClient.token()` (JWT client plugin) → short-lived JWT. **[Design]** `lib/api.ts` acquires/caches it in memory, attaches `Authorization: Bearer`, and on a 401 refetches once then retries the original request once; persistent 401 ⇒ clear token → `/login?returnTo=…`. Never persist JWT in `localStorage`. Page reloads re-derive both session (cookie) and JWT (fresh `/token` call) — this is what makes AC-010 (reload safety) hold.

**Verification (server `verifyToken`):**

```
token ─▶ jose jwtVerify(token, JWKS) ─▶ signature ok? kid known?
      ─▶ iss == baseURL? aud == baseURL? exp > now?
      ─▶ payload {id,email,role} ─▶ req.user = {id,email}
      ─▶ role middleware loads DB user by email ─▶ role/isVerified NOW
```

- JWKS source **[Decision]**: remote set from `{BETTER_AUTH_URL}/api/v1/auth/jwks` (docs' `createRemoteJWKSet` pattern) with caching; on unknown `kid` refetch (rotation, F-22). Same-process local reads are a plugin-internal optimisation for its own endpoints — custom middleware uses the public JWKS path for clarity.
- `role` claim is **advisory only**: authorisation always re-reads role/isVerified from DB (stale-claim window ≤15 min otherwise; AC-012/014).
- Missing/invalid/expired ⇒ **401**, empty data. Valid token, wrong entitlement ⇒ **403** (next middleware).

## 5. Session Handling

- Cookie: BetterAuth `session_token` (opaque ID into `session` collection via adapter); Secure, HttpOnly, SameSite=Lax, Path=/, host-only defaults. In production the same-origin rewrite makes OAuth state and session cookies first-party on the client host. Do not add a shared cookie domain, change SameSite, or disable state checks.
- Expiry/refresh: defaults (7d/1d, F-18). Logout ends session and clears both cookies immediately; with the 5-min cookie cache, *other* devices may show stale UI session state until cache expiry, but their API calls still re-verify role/`isVerified` against the DB on every request.
- **Reload contract:** client guards must render a loading state until `getSession` resolves — never redirect to `/login` on "unknown yet" (the named 0-mark trap; F-05 Proxy is optimistic-only if used at all).
- Passwords: BetterAuth-owned hashing/storage (never app code, never plaintext logs — AC-074/NFR-016). Generic login failures (F-39): one message for unknown-email and wrong-password alike.

## 6. Environment (names only — values secret, server host only)

`MONGODB_URI` (shared with adapter) · `BETTER_AUTH_SECRET` · `BETTER_AUTH_URL` (local `http://localhost:8000`; production frontend HTTPS origin, also JWT iss/aud) · `CLIENT_URL` (local `http://localhost:3000`; production exact frontend origin for CORS + trusted origins + Stripe result redirects) · `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` (preferred server-only OAuth names; legacy `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` aliases are accepted) · `JWT` keys: **none manual** (plugin-managed `jwks` collection) · `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GROQ_API_KEY` (server-only) · Client `.env.local`: `NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:8000`; production uses the frontend origin, with `API_PROXY_TARGET` routing `/api/v1/*` to Express and `API_ORIGIN` used by RSC/Proxy server-side reads. `NEXT_PUBLIC_SITE_URL` (optional public origin, fallback `https://krishihaat-lemon.vercel.app`) feeds SEO canonical/OG/sitemap/robots URLs.

Google's authorized redirect URI is `http://localhost:8000/api/v1/auth/callback/google` locally. In production, set it to `<frontend origin>/api/v1/auth/callback/google`; the Next rewrite forwards that callback to Express. Production `CLIENT_URL` and `BETTER_AUTH_URL` must be the same frontend origin.

## 7. Implementation Notes (current build)

- **Stack installed:** `better-auth@1.7.30` in both apps. Server: Express 5 on `PORT=8000`, `basePath=/api/v1/auth`, mounted via `toNodeHandler` **before** `express.json()` (`app.all("/api/v1/auth/*splat", …)`), credentialed CORS restricted to `CLIENT_URL`. Adapter: `mongodbAdapter(db, { client })` reusing the single native-driver `MongoClient` in `config/db.ts` (no second connection, no Mongoose).
- **Server config:** `src/modules/auth/auth.ts` — email/password (`minPasswordLength:6`) plus Google OAuth; production startup requires both OAuth credentials and valid HTTPS origins, `user.modelName="users"`, additional fields (`role, phone, district, address, farmName, isVerified`), and the `databaseHooks.user.create.before` sanitiser (operator kept only if exact; admin/junk ⇒ user; `isVerified` always false; operator without farmName ⇒ 400).
- **Env names in use:** server `.env` → `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CLIENT_URL`, `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` (+ Mongo/port); client `.env.local` → `NEXT_PUBLIC_BETTER_AUTH_URL`, `NEXT_PUBLIC_SITE_URL` (canonical SEO origin) and `API_ORIGIN` (the latter server-only; no secrets client-side).
- **Client:** `src/lib/auth/auth-client.ts` (`createAuthClient` with `basePath=/api/v1/auth` + `inferAdditionalFields`), `auth-utils.ts` (role mapping, safe returnTo), navbar session bridge `components/auth/AuthNav.tsx`, guard `components/auth/ProtectedRoute.tsx` (UX only), and register/login forms wired to `signUp.email` / `signIn.email`. Production browser auth/API paths use the same-origin rewrite; server-side catalog and Proxy lookups use `API_ORIGIN`.
- **Verified manually (17 Dec 2026):** sign-up → session → sign-in → sign-out; duplicate email 422 `USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL`; wrong password 401 `INVALID_EMAIL_OR_PASSWORD`; `role:"admin"` payload stored as `user`; operator without farmName 400. Test users were removed from MongoDB afterwards.

*Next: `AUTHORIZATION.md`.*
