# Authentication — KrishiHaat

| Field | Value |
|---|---|
| Stack | BetterAuth (server-hosted, MongoDB adapter) + JWT plugin · SRS FR-043…059 · Research F-14…F-22 |
| Status | Design. Exact option/hook shapes must be re-verified against the **installed** BetterAuth version at build (docs drift: Register warnings). |

## 1. Topology & Boundaries

```
Browser ──session cookie──▶ Next.js client ──(BetterAuth React client)──▶ Express /api/v1/auth/*
Browser ──Bearer JWT──────▶ Next.js client ──(lib/api.ts)───────────────▶ Express protected APIs
Express ──JWKS (local/remote)──▶ verifyToken middleware
```

| Concern | Client owns | Server owns |
|---|---|---|
| Passwords | Collect + inline rules only | Hashing (BetterAuth), storage, verification (F-16 via config) |
| Session | Hold cookie (browser-managed), read `useSession` for UI | Session records, expiry/refresh/revocation |
| JWT | Fetches token, attaches Bearer, retries once on 401 after refetch | Signing keys (plugin `jwks` store), JWKS endpoint, verification |
| Secrets | **None** (ImgBB public key + public URLs only) | All (§5 env list) |

**Frontend route protection is not authentication security** — it is UX redirection. The API trusts only (a) BetterAuth session for `/api/v1/auth/*` and (b) JWKS-verified JWT + DB role lookup for custom APIs (F-40).

## 2. BetterAuth Server Configuration (responsibilities)

The `auth` instance (single home: `modules/auth/auth.ts`, FOLDER-STRUCTURE) shall configure:

| Option | KrishiHaat setting | Why / source |
|---|---|---|
| `database` | `mongodbAdapter(db, { client })` — shared `MongoClient` with the app; `client` passed so adapter uses transactions on replica sets (F-14). Version-appropriate import (`@better-auth/mongo-adapter` current vs `better-auth/adapters/mongodb` older — pin first). | One Mongo deployment serves auth + app collections |
| `baseURL` | Explicit public auth origin per environment (`BETTER_AUTH_URL`): `http://localhost:8000` locally; the **client origin** in production behind ADR-009's rewrite | OAuth callback/cookie origin and JWT iss/aud correctness (F-19/F-22) |
| `basePath` | **`/api/v1/auth`** (explicit override — library default is `/api/auth`; set it so auth sits under the versioned `/api/v1` prefix) | Mount handler there (API-SPEC §3); JWKS therefore at `/api/v1/auth/jwks` |
| `trustedOrigins` | `[CLIENT_URL]` (+ `http://localhost:3000` in dev). `CLIENT_URL` is the client origin in both environments. Static list preferred; wildcards only if preview domains are real. | Browser calls (F-19); must match CORS allowlist (AC-070) |
| `secret` | `BETTER_AUTH_SECRET` env (32-byte random, `openssl rand -base64 32` per docs); unset-in-prod throws — fail fast at boot | Signing/encryption (F-19) |
| `emailAndPassword` | `enabled:true`; ⚠️ **`minPasswordLength: 6`** to match assignment (library default is 8 — F-20); composition (upper+lower) enforced client-side per brief + **[Recommendation]** server-side in hook/validator mirror (SRS FR-044) | AC-002 |
| `socialProviders.google` | `{ clientId, clientSecret }` from env; local redirect URI = `http://localhost:8000/api/v1/auth/callback/google`; production redirect URI = `<client origin>/api/v1/auth/callback/google` (proxied to Express) | F-19; Google users default role `user` (§3) |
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
1. Force `role`: keep `operator` only if input was exactly `operator`; everything else (incl. `admin`, missing, junk) ⇒ `user`. (Google signups arrive without role ⇒ `user`.)
2. Force `isVerified = false`.
3. Reject (throw `APIError("BAD_REQUEST", …)` per docs pattern) when: operator without farmName; district ∉ 64-list; password already failed library checks upstream.
4. Never send email/external calls from `before` — use `after` if ever needed.

This satisfies BR-033/AC-003 even if a client submits crafted payloads, including the Google path (`mapProfileToUser` values still pass through the same server-owned rules — fields with `input:false` ignore provider values per F-16 profile-mapping semantics).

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

- Cookie: BetterAuth `session_token` (opaque ID into `session` collection via adapter); `Secure` in production (F-19 protocol behaviour), `httpOnly` by library defaults — verify at build.
- Expiry/refresh: defaults (7d/1d, F-18). Logout ends session and clears both cookies immediately; with the 5-min cookie cache, *other* devices may show stale UI session state until cache expiry, but their API calls still re-verify role/`isVerified` against the DB on every request.
- **Reload contract:** client guards must render a loading state until `getSession` resolves — never redirect to `/login` on "unknown yet" (the named 0-mark trap; F-05 Proxy is optimistic-only if used at all).
- Passwords: BetterAuth-owned hashing/storage (never app code, never plaintext logs — AC-074/NFR-016). Generic login failures (F-39): one message for unknown-email and wrong-password alike.

## 6. Environment (names only — values secret, server host only)

`MONGODB_URI` (shared with adapter) · `BETTER_AUTH_SECRET` · `BETTER_AUTH_URL` (public auth origin; local Express origin, production client origin; also JWT iss/aud) · `CLIENT_URL` (client origin for CORS + trustedOrigins + Stripe result redirects) · `GOOGLE_OAUTH_CLIENT_ID/SECRET` (server-only) · `JWT` keys: **none manual** (plugin-managed `jwks` collection) · `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GROQ_API_KEY` (server-only) · Client side `.env.local`: `NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:8000` locally; production uses the client origin (or omits it to use the same-origin `/api/v1/auth` rewrite).

## 7. Implementation Notes (current build)

- **Stack installed:** `better-auth@1.7.30` in both apps. Server: Express 5 on `PORT=8000`, `basePath=/api/v1/auth`, mounted via `toNodeHandler` **before** `express.json()` (`app.all("/api/v1/auth/*splat", …)`), credentialed CORS restricted to `CLIENT_URL`. Adapter: `mongodbAdapter(db, { client })` reusing the single native-driver `MongoClient` in `config/db.ts` (no second connection, no Mongoose).
- **Server config:** `src/modules/auth/auth.ts` — `emailAndPassword` (min length 6), Google provider only when both OAuth env vars exist, `user.modelName="users"`, additional fields (`role, phone, district, address, farmName, isVerified`), and the `databaseHooks.user.create.before` sanitiser (operator kept only if exact; admin/junk ⇒ user; `isVerified` always false; operator without farmName ⇒ 400).
- **Env names in use:** server `.env` → `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CLIENT_URL`, `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` (+ Mongo/port); client `.env.local` → `NEXT_PUBLIC_BETTER_AUTH_URL` only (secret never client-side).
- **Client:** `src/lib/auth/auth-client.ts` (`createAuthClient` with `basePath=/api/v1/auth` + `inferAdditionalFields`), `auth-utils.ts` (role mapping, safe returnTo), navbar session bridge `components/auth/AuthNav.tsx`, guard `components/auth/ProtectedRoute.tsx` (UX only; no dashboard routes exist yet), register/login forms wired to `signUp.email` / `signIn.email`, Google button to `signIn.social({ provider: "google" })`.
- **Verified manually (17 Dec 2026):** sign-up → session → sign-in → sign-out; duplicate email 422 `USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL`; wrong password 401 `INVALID_EMAIL_OR_PASSWORD`; `role:"admin"` payload stored as `user`; operator without farmName 400; Google sign-in returns an `accounts.google.com` consent URL. Test users were removed from MongoDB afterwards.
- **Google console:** authorize the redirect URI `http://localhost:8000/api/v1/auth/callback/google` for local development and `<client origin>/api/v1/auth/callback/google` for production; add each frontend origin as an authorized JavaScript origin.

*Next: `AUTHORIZATION.md`.*
