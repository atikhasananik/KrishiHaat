# Engineering Standards — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 · Applies to both repos (`krishihaat/`, `KrishiHaat-Server/`) |
| Companion | GIT-WORKFLOW.md · CODE-REVIEW-CHECKLIST.md · FOLDER-STRUCTURE.md |

## 1. TypeScript Conventions

- `strict: true` everywhere (F-08); no `any` in application code — use `unknown` + narrowing at boundaries (JWT payloads, provider responses, form data).
- Server is ESM (`"type":"module"`, `nodenext`): relative imports carry `.js` extensions per NodeNext rules (existing scaffold convention — keep consistent); `verbatimModuleSyntax` ⇒ `import type` for type-only imports.
- Client: `moduleResolution:"bundler"`, `@/*` path alias only (no deep relative `../../..` chains).
- Domain types live with their module (`*.model.ts` schemas/inferred types, shared API DTO types in `lib/` client-side / module service return types server-side). Money = `number` BDT rounded 2dp at the service boundary; kg = integer `number`.
- Enums as string-literal unions matching DB enums exactly (`'open'|'dispatched'…`) — one source per side, mirrored deliberately.

## 2. Naming Conventions

| Thing | Convention | Example |
|---|---|---|
| Folders/files (server modules, utils, routes) | kebab-case | `batch.service.ts`, `verify-token.ts` |
| React components/files | PascalCase file + component | `BatchCard.tsx`, `StockProgress` |
| Functions/vars | camelCase | `computeOrderTotal`, `availableKg` |
| Types/interfaces | PascalCase, no `I` prefix | `BatchStatus`, `OrderSummary` |
| Constants | UPPER_SNAKE | `PAGE_SIZE = 9` |
| DB fields | camelCase exactly as DATABASE.md | `buyerEmail`, `tranId` |
| API paths | `/api/v1/<plural-noun>` kebab | `/api/v1/operator/batches` |
| Env vars | UPPER_SNAKE, prefixed by owner | `BETTER_AUTH_SECRET`, `NEXT_PUBLIC_API_URL` |

## 3. Folder Organization

Follow FOLDER-STRUCTURE.md exactly: server `modules/<feature>/{*.route,*.controller,*.service,*.model,*.validators}.ts`; client `app/` routes mirror assignment table, shared UI in `components/`, single API/auth entry in `lib/`. No new top-level dirs without updating FOLDER-STRUCTURE in the same PR. No business logic in routes/controllers (server) or in page components' data layer (client calls `lib/api`).

## 4. API Response Conventions

- Envelope (API-SPEC D-API-2): success `{success:true,message,data}`, error `{success:false,message,errors?}`.
- Status codes per D-API-3 (401/403 authz, 400 validation, 404 missing, 409 conflict/illegal-transition, 502 upstream).
- Lists: pagination object inside `data` (`{items…}` shape per endpoint — batches use `{batches,total,page,totalPages}` exactly).
- Timestamps ISO-8601; money numbers 2dp; IDs as strings.
- Never return password hashes, tokens, other users' records, or stack traces (FR-073).

## 5. Error Handling

- Services throw typed errors carrying HTTP status + safe message; central Express error handler (4-arg, mounted **last**, F-23) shapes the envelope; `NODE_ENV=production` in prod (no stacks).
- Async handlers rely on Express 5 auto-forwarding — **always return/await** promise chains (F-23 crash trap).
- Client: field errors inline; form/page failures toast + panel with retry (DESIGN §19); 401 → token refetch once → login-with-return; 403 → toast/Forbidden, never silent blanks.
- Payment/AI provider failures map to friendly messages (502 + retryable flag shape per API-SPEC), raw provider payloads logged server-side only (redacted).

## 6. Validation

- **Server is authoritative.** Every endpoint validates via its module `*.validators.ts` (types, enums, ranges, district∈64, future dates, whole-kg, ownership/state preconditions in services).
- Client validation mirrors for UX only (live totals, inline errors) and must never be the sole check (AC-042 direct-API probes).
- Sanitise role/identity fields server-side regardless of client input (AUTHENTICATION §3.1 hook + service guards).
- Mongoose schema validation (if Mongoose adopted) does **not** replace service validators — update-path validators skip `$inc` (F-31), so stock-affecting ops validate explicitly.

## 7. Logging

- Server: structured-ish `console` logs at info/error with request context (`tranId`, route, status) — no logging library mandated in v1 **[Decision: keep dependency-free until volume justifies]**.
- **Never log:** passwords, JWTs, session tokens, DB URIs, Stripe secrets, Gemini key, full card data. Stripe event IDs/`tranId` are log-safe correlation IDs.
- Auth failures, payment outcomes (VALID/FAILED/mismatch), and 5xx are always logged (F-39 auditability). Client: no `console.log` in committed code except via dev-only logger guard.

## 8. Environment Configuration

- Names-only contract in each repo's `.env.example`; real `.env`/`.env.local` git-ignored (root `.gitignore` covers `.env*` with example exceptions).
- Server env: `PORT, MONGODB_URI, BETTER_AUTH_SECRET, BETTER_AUTH_URL, CLIENT_URL, GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, GROQ_API_KEY`.
- Client public env: `NEXT_PUBLIC_BETTER_AUTH_URL` (local Express origin; production frontend origin), `NEXT_PUBLIC_IMGBB_API_KEY`, `NEXT_PUBLIC_SITE_URL` (canonical public origin for metadata, robots and sitemap; fallback `https://krishihaat-lemon.vercel.app`).
- Client deployment server-only env: `API_PROXY_TARGET` (Express origin for same-origin `/api/v1/*` rewrites) and `API_ORIGIN` (Express origin for RSC/Proxy lookups; never exposed to browser code).
- New var ⇒ add to `.env.example` + host dashboard + this file in the same PR. Stripe credentials remain server-only and are configured for the intended test/live environment.

## 9. Git, Commits, Code Review & Documentation Practices

Summarised here; normative detail in `GIT-WORKFLOW.md` and `CODE-REVIEW-CHECKLIST.md`:
- Feature branches off `main`; PR per milestone slice; **no squash-merge** (assignment counts meaningful commits — history must survive).
- Conventional-style messages (`feat(batch): …`), one working increment per commit, **never artificial** (empty/touch-only commits prohibited; if the count is short, split real work smaller at planning time).
- Every PR runs the CODE-REVIEW-CHECKLIST (self-review minimum for solo work, recorded in PR description).
- Docs ride along: behaviour/contract changes update the owning doc (API-SPEC, AUTHENTICATION, DATABASE, ADR) in the same PR; ADRs (`docs/decisions/`) for irreversible choices (persistence layer first).

## 10. Dependency Policy

- Pin versions; prefer official packages (BetterAuth, `jose` for JWKS per F-22 docs example, `motion` not legacy `framer-motion` per F-13, `mongodb`/Mongoose per ADR-002).
- New dependency ⇒ PR note: purpose, official-docs check (version-correct imports), bundle/server impact. Run `npm audit` before each milestone exit (F-24).
- No dependency duplicates (one HTTP client path via `lib/api`, one date lib max, etc.).
