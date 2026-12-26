# KrishiHaat — Frontend

Next.js 16 client for **KrishiHaat**, a farm-to-home harvest pre-order marketplace for Bangladesh. Verified farmer groups (Operators) publish upcoming harvest batches; Buyers pre-order kilograms and pay through Stripe Checkout; Admins manage the catalogue, verify operators, and monitor platform activity.

This repository contains the **web client only**. Business rules, pricing, stock, payments, authentication, and authorization live in the separate Express API: [KrishiHaat-Server](https://github.com/atikhasananik/KrishiHaat-Server).

## Table of Contents

- [Project Overview](#project-overview)
- [Implemented Features](#implemented-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Backend Connection](#backend-connection)
- [Authentication and Google Sign-In](#authentication-and-google-sign-in)
- [Scripts](#scripts)
- [Build and Deployment](#build-and-deployment)
- [Krishi AI Assistant](#krishi-ai-assistant)
- [Asset Credits](#asset-credits)
- [Scope Notes and Not Implemented Here](#scope-notes-and-not-implemented-here)
- [Related Repositories and Documentation](#related-repositories-and-documentation)

## Project Overview

KrishiHaat connects city buyers directly with verified farming groups, replacing a chain of middlemen with a transparent pre-order model. The client provides the public marketplace, account flows, buyer/operator/admin dashboards, the login-only Krishi AI assistant, and post-checkout result pages.

The client is deliberately thin where trust matters:

- The Express API is the security boundary for authentication, roles, ownership, stock, totals, and payment status.
- Next.js route guards in `src/proxy.ts` and `ProtectedRoute` are navigation UX only.
- The browser never receives provider secrets (Stripe, Groq, ImgBB, MongoDB, or Better Auth secrets).
- The browser never treats a Stripe success redirect as proof of payment; the server verifies the payment session and processes signed webhooks.

Documented production origins from ADR-014:

| Application | Origin |
|---|---|
| Frontend (Next.js) | `https://krishihaat-lemon.vercel.app` |
| Backend (Express) | `https://krishi-haat-server-tau.vercel.app` |

## Implemented Features

### Public marketplace

- **Home page** with seven sections: hero, open harvest batches, how pre-ordering works, crops in season, fields-to-table journey, buyer testimonials, and FAQ.
- **Harvest batches catalogue (`/batches`)** with URL-driven search, category, district, sort (`price-asc`, `price-desc`, `harvest-asc`), and pagination. Filters are shareable and restored by browser back/forward.
- **Harvest detail page (`/batches/[id]`)** rendered as a React Server Component with batch details, stock progress, farm rating, public reviews, and a buyer pre-order form.
- **Pre-order flow** for signed-in Buyer accounts: the client shows a display-only total, submits the order to the API, and redirects to the returned Stripe Checkout URL. The server recomputes the authoritative total and holds stock only after validated payment.
- **About page (`/about`)** describing the mission, process, stakeholders, and benefits.
- **Responsive navigation, footer, back-to-top control**, branded loading/error/not-found states, and reduced-motion support.

### Authentication and accounts

- **Login and registration (`/login`, `/register`)** with a split brand layout, validation, safe `returnTo` handling, and a Google sign-in button.
- **Better Auth email/password and Google OAuth** through the Express server at `/api/v1/auth`. The client uses Better Auth's JWT plugin to request short-lived Bearer tokens for API calls.
- **Role-based dashboards** after login:
  - Buyer → `/dashboard/user`
  - Operator → `/dashboard/operator`
  - Admin → `/dashboard/admin`
- **Shared profile (`/dashboard/profile`)** for editing name, profile picture, phone, district, delivery address, and farm/group name (operators). Email and role remain read-only.
- **Profile and batch image uploads** go through the client's `uploadImageTo` helper to the Express server, which proxies uploads to ImgBB. No ImgBB key exists in the browser.

### Role dashboards

- **Buyer dashboard**
  - Overview stats and account/profile completeness.
  - My orders with status filters, payment retry for pending orders, and a review dialog for eligible paid-and-delivered orders.
  - Payments history.
  - Wishlist of saved batches (`/dashboard/user/wishlist`) with live availability resolved from the catalogue at read time.
  - In-app notifications (bell/dropdown) for order, payment, batch, wishlist, and review events affecting the account.
- **Operator dashboard**
  - Overview stats, verification status, and profile completeness.
  - My batches with search, status/category filters, sorting, pagination, edit, cancel, dispatch, and delete actions.
  - Add batch page with image upload; batch creation and image upload require an admin-verified operator account.
  - Batch orders page showing buyer/order details with single-order and bulk delivery actions for dispatched harvests.
  - Payments received list.
- **Admin dashboard**
  - Platform overview stats and revenue-by-crop-category chart.
  - Crops management (create, edit, activate/deactivate, delete; deletion is blocked when a crop is in use).
  - Users management with search/filter/sort, operator verification, and super-admin-only role changes.
  - All batches overview and all transactions/payments list with valid-revenue total.

### Reviews and ratings

- Public harvest pages show farm-wide average rating and total review count, plus paginated reviews for the batch.
- Eligible buyers (own paid-and-delivered order) can submit one immutable rating (1–5) and comment (10–500 characters) from the buyer orders page.
- Public reviewer names are minimized by the server (first name + last initial); buyer emails are never public.

### Wishlist and notifications

- Buyers can save/unsave batches to a server-backed wishlist (heart on batch cards/detail, dedicated `/dashboard/user/wishlist` page); saved state syncs across devices and deleted batches resolve as unavailable instead of vanishing silently.
- Notifications are generated server-side from domain events (orders, payments, batch lifecycle, wishlist saves, reviews) with per-recipient dedupe; the navbar bell shows an unread badge and dropdown with mark-read/read-all/delete. Notification state is keyed to the signed-in account and resets on account switch.

### Krishi AI assistant

- Full-page chat at `/ai-assistant` with saved conversation history, suggested prompts, markdown rendering, typing indicator, retry on failure, and linked batch result cards.
- Login is required; the backend permits Buyer and Operator accounts only.
- Conversations are persisted server-side per account and cached locally in the browser (localStorage) for quick restore.

### Payments and post-checkout pages

- `/payment/success`, `/payment/fail`, and `/payment/cancel` read the `tranId` (and optional `session_id`) from the URL and render state from the server.
- On the success page, the client polls `GET /api/v1/payments/verify-session` when a `session_id` is present (or rechecks orders as a fallback) until the server reports a terminal state.
- Failed/cancelled pages allow retrying payment for a still-pending order without creating a new order.
- The browser never confirms money; status comes from the server's Stripe webhook/verification path.

### SEO, metadata, and routing polish

- Per-page metadata built through `src/lib/seo/`, Open Graph and Twitter image routes, `robots.ts`, `sitemap.ts`, web app icons, and a branded `not-found.tsx`.
- Error boundaries (`error.tsx`, `global-error.tsx`) and route loading states.
- Legacy URL redirects in `next.config.ts`:
  - `/dashboard/operator/harvests/new` → `/dashboard/operator/add-batch`
  - `/dashboard/operator/harvests` → `/dashboard/operator/my-batches`
  - `/dashboard/admin/harvests` → `/dashboard/admin/batches`

### UI and interaction

- Design tokens in `src/app/globals.css` (Tailwind CSS v4 CSS-first configuration) with DM Sans body text and Sora display headings.
- shadcn/ui `base-nova` components built on Base UI primitives.
- Motion animations, plus GSAP + Lenis smooth scrolling through the shared `SmoothScrollProvider` only.
- Sonner toasts for feedback; no `alert()`/`confirm()` dialogs.
- **Internationalization (next-intl, ADR-018)**: English/Bengali UI strings in `messages/en.json` / `messages/bn.json`, cookie-based locale via `src/i18n/` (no URL locale segments), with a language switcher.

## Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Framework | Next.js 16.5.2 (App Router, Turbopack) | React Compiler enabled; typed routes; async `params`/`searchParams` |
| UI runtime | React 19.3.1 | Server Components for public catalogue/detail reads |
| Language | TypeScript 5 | Strict typing; run `npx tsc --noEmit` manually |
| Styling | Tailwind CSS 4.3.3 | CSS-first tokens; `@tailwindcss/turbopack` loader |
| Components | shadcn `base-nova` + `@base-ui/react` | Generated `src/components/ui/*` primitives |
| Auth | Better Auth 1.7.30 | `better-auth/react` + JWT client plugin |
| Animation | Motion (`motion/react`) | Component-level animation with reduced-motion handling |
| Smooth scroll | GSAP + Lenis | Centralized in `SmoothScrollProvider` |
| AI rendering | `react-markdown` + `remark-gfm` | Renders assistant replies in the chat |
| Icons / toasts | `lucide-react`, `sonner` | |
| Fonts | `next/font` (DM Sans, Sora) | CSS variables `--font-sans`, `--font-display` |
| Package manager | npm | `package-lock.json` is committed |
| Runtime | Node.js `>=20.9.0` | Required by Next.js 16.5.2 |

## Project Structure

```text
krishihaat/
├── public/
│   └── images/                  # Optimized site images (hero, crops, journey, FAQ)
├── src/
│   ├── app/
│   │   ├── (public)/            # Home, /batches, /batches/[id], /about, payment result pages
│   │   ├── (auth)/              # Bare /login and /register split layout
│   │   ├── (ai)/                # Navbar-only /ai-assistant shell
│   │   ├── dashboard/           # Protected dashboard shell + user/operator/admin/profile routes
│   │   ├── layout.tsx           # Root fonts, providers, metadata
│   │   ├── globals.css          # Tailwind v4 import + design tokens
│   │   ├── robots.ts            # robots.txt
│   │   ├── sitemap.ts           # Sitemap using public catalogue
│   │   ├── opengraph-image.tsx  # Social image route
│   │   ├── twitter-image.tsx    # Twitter/X image route
│   │   ├── not-found.tsx        # Branded 404
│   │   ├── loading.tsx          # Route loading state
│   │   ├── error.tsx            # Route error boundary
│   │   └── global-error.tsx     # Global error boundary
│   ├── components/
│   │   ├── home/                # Seven home page sections
│   │   ├── about/               # About page sections
│   │   ├── batches/             # Catalogue browser, cards, details, pre-order, reviews
│   │   ├── forms/               # Login/register fields and validation
│   │   ├── auth/                # Auth layout, Google button, ProtectedRoute
│   │   ├── ai-assistant/        # Chat UI components and suggestions
│   │   ├── payment/             # Payment result page state
│   │   ├── notifications/       # Notification bell, dropdown, per-user state provider
│   │   ├── dashboard/           # Shell + role-specific + shared dashboard components
│   │   ├── layout/              # Navbar and footer
│   │   ├── motion/              # GSAP reveal helpers
│   │   ├── providers/           # SmoothScrollProvider
│   │   └── ui/                  # Generated shadcn/Base UI components
│   ├── i18n/                  # next-intl request/locale config (cookie-based, ADR-018)
│   ├── hooks/
│   │   ├── useKrishiAiChat.ts   # Chat state, local cache, send/retry/delete
│   │   └── use-mobile.ts
│   ├── lib/
│   │   ├── api/                 # Fetch core, domain modules, RSC server fetches
│   │   ├── auth/                # Better Auth client + role/returnTo helpers
│   │   ├── ai-assistant/        # Types, localStorage cache, transport service
│   │   ├── dashboard/           # Navigation source of truth + formatting helpers
│   │   ├── seo/                 # Site constants and metadata builders
│   │   ├── districts.ts         # Canonical 64-district list
│   │   └── utils.ts             # `cn` class helper
│   ├── proxy.ts                 # Next.js 16 Proxy: early UX redirects for auth/dashboard routes
│   └── assates/                 # Original hero source photos (not served; do not import)
├── messages/                    # next-intl locale strings (en.json, bn.json)
├── docs/                        # Requirements, architecture, workflows, design, planning, ADRs
├── next.config.ts               # Rewrites, legacy redirects, Turbopack/Tailwind config
├── components.json              # shadcn configuration
└── package.json
```

Notes:

- `src/lib/dashboard/navigation.ts` is the single source of truth for sidebar items, role homes, and breadcrumbs. Add new dashboard routes there so they are reachable from the UI.
- `src/lib/api` is the only client data-access facade. Browser calls go through `apiFetch`, `publicFetch`, or `uploadImageTo`; React Server Components use `src/lib/api/server.ts` and must not import `src/lib/api/client.ts`.
- `src/assates/` is the misspelled originals folder for hero photos. It is not served and must not be imported; optimized derivatives live under `public/images/**`.
- `next.config.ts` owns the production `/api/v1/*` rewrite and the legacy URL redirects. When renaming a route, update navigation, redirects, and documentation together.

## Getting Started

### Prerequisites

- Node.js `>=20.9.0` and npm.
- A running KrishiHaat Express API (see [KrishiHaat-Server](https://github.com/atikhasananik/KrishiHaat-Server)) with access to its MongoDB database.
- For feature-specific testing:
  - Google OAuth credentials configured on the backend for Google sign-in.
  - Stripe test credentials and webhook forwarding configured on the backend for checkout.
  - `GROQ_API_KEY` configured on the backend for live Krishi AI replies.
  - `IMGBB_API_KEY` configured on the backend for image uploads.

### Local setup

```bash
git clone https://github.com/atikhasananik/KrishiHaat.git
cd krishihaat
npm install
cp .env.example .env.local
# Edit .env.local for local development, then:
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Start the backend on port `8000` (or update `NEXT_PUBLIC_BETTER_AUTH_URL` to match its origin).

For local development, the browser talks directly to Express:

```env
# .env.local — local development
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:8000
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Leave these unset locally so Next.js does not proxy /api/v1:
# API_PROXY_TARGET=
# API_ORIGIN=
```

`.env.local` is git-ignored. Never commit real environment values.

## Environment Variables

| Variable | Scope | Local development | Production (Vercel) | Purpose |
|---|---|---|---|---|
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Browser-visible + build-time | `http://localhost:8000` (Express origin) | `https://krishihaat-lemon.vercel.app` (frontend origin) | Better Auth base URL and browser API origin. Required in production; production must be an HTTPS origin with no path/query/hash. |
| `NEXT_PUBLIC_SITE_URL` | Browser-visible + build-time | Optional; set `http://localhost:3000` or use the production fallback | `https://krishihaat-lemon.vercel.app` | Canonical public origin used by metadata, Open Graph/Twitter URLs, `robots.txt`, and `sitemap.xml`. Falls back to `https://krishihaat-lemon.vercel.app`. |
| `API_PROXY_TARGET` | Server-only (Next.js config) | Leave unset | `https://krishi-haat-server-tau.vercel.app` | Express HTTPS origin for the `/api/v1/:path*` rewrite. Required when `VERCEL_ENV=production`; must be an HTTPS origin without a path, query, or hash. |
| `API_ORIGIN` | Server-only (RSC + Proxy) | Leave unset | `https://krishi-haat-server-tau.vercel.app` | Express origin for React Server Component fetches and `src/proxy.ts` session-role checks. Falls back to `NEXT_PUBLIC_BETTER_AUTH_URL`, then `http://localhost:8000` in development. |

Framework-managed variables such as `NODE_ENV`, `VERCEL`, and `VERCEL_ENV` are supplied by Next.js/Vercel and do not need to be set manually.

### Why the production auth URL is the frontend origin

Production browser auth and API calls stay on the frontend origin and are proxied to Express by the Next.js rewrite. This keeps Better Auth's OAuth state cookie and session cookie first-party on the frontend domain. Backend `BETTER_AUTH_URL` and `CLIENT_URL` must also be set to the exact frontend HTTPS origin (see ADR-014).

Common misconfiguration: setting `NEXT_PUBLIC_BETTER_AUTH_URL` to the backend URL in production bypasses the same-origin rewrite and can break Google OAuth state/cookie handling. Use the frontend origin there; use `API_PROXY_TARGET` and `API_ORIGIN` for the backend origin.

### Validation behavior in the code

- `src/lib/auth/auth-client.ts` requires `NEXT_PUBLIC_BETTER_AUTH_URL` in production and rejects non-HTTPS URLs or URLs with a path/query/hash (local HTTP builds are allowed for `localhost`/`127.0.0.1` outside Vercel production).
- `next.config.ts` requires `API_PROXY_TARGET` when `VERCEL_ENV=production` and rejects any non-HTTPS, path-containing, query-containing, or hash-containing target.
- The API base URL in the browser is `${authBaseURL}/api/v1`.

## Backend Connection

The Express API is mounted at `/api/v1`, with Better Auth at `/api/v1/auth`. All application API responses use the envelope `{ success, message, data }` on success and `{ success, message, errors? }` on failure; Better Auth endpoints return Better Auth's own response shapes.

| Context | Request path | Notes |
|---|---|---|
| Local browser | `http://localhost:8000/api/v1/...` | Direct to Express; no Next rewrite because `API_PROXY_TARGET` is unset. |
| Local RSC/server | `http://localhost:8000/api/v1/...` | `API_ORIGIN` → `NEXT_PUBLIC_BETTER_AUTH_URL` → localhost fallback. |
| Production browser | `https://krishihaat-lemon.vercel.app/api/v1/...` | Next.js rewrites to `API_PROXY_TARGET`; cookies remain first-party. |
| Production RSC/Proxy | `https://krishi-haat-server-tau.vercel.app/api/v1/...` | Direct server-side fetch using `API_ORIGIN`. |

### Data-access plumbing

- **`apiFetch`** — authenticated browser calls. It requests a short-lived JWT from Better Auth (`authClient.token()`), caches it in memory only (never `localStorage`), attaches `Authorization: Bearer <token>`, sends credentials, retries once on 401 after refetching the token, and redirects dashboard pages to `/login?returnTo=...` on a persistent 401.
- **`publicFetch`** — unauthenticated public endpoints such as crops and open batches.
- **`uploadImageTo`** — multipart upload to our Express server (which proxies to ImgBB); it never sends a client-side ImgBB key.
- **`src/lib/api/server.ts`** — server-only public catalogue fetches (`getActiveCropsServer`, `getBatchServer`, `getLatestAvailableBatchesServer`, `getAllOpenBatchesServer`) used by React Server Components and metadata/sitemap routes. It must not import the browser auth client.
- **Domain modules** under `src/lib/api/` cover crops, batches, users, stats, orders, payments, reviews, wishlist, and notifications; all are re-exported from `src/lib/api.ts`.

## Authentication and Google Sign-In

### Better Auth configuration

`src/lib/auth/auth-client.ts` creates the Better Auth React client with:

- `baseURL`: the resolved `authBaseURL` (Express origin locally; frontend origin in production).
- `basePath`: `/api/v1/auth`.
- Plugins: `jwtClient()` and `inferAdditionalFields` for `role`, `phone`, `district`, `address`, `farmName`, and `isVerified`.

The backend owns registration sanitization and authorization:

- Self-registration accepts only Buyer (`user`) and Operator (`operator`); an explicit `admin` or unsupported role value is rejected by the server, and omitting the role defaults to `user`. A signed-in user can never change their own role through profile updates — role changes are super-admin only (enforced server-side; security audit KH-AUD-01).
- Operator registration requires a farm/group name.
- `isVerified` starts `false` and is server-owned; only Admins can verify operators.
- Admin accounts cannot self-register; the super admin is derived from the backend's `SUPER_ADMIN_EMAIL`.
- The backend issues a 15-minute JWT via its JWKS endpoint. Every protected API request verifies the token, reloads the user from MongoDB, and authorizes using the stored role and verification state; token role claims are advisory.

### Google sign-in flow

The Google button calls `signIn.social` with:

- `provider: "google"`
- `callbackURL`: the current frontend origin plus a safe `returnTo` path or `/dashboard`
- `errorCallbackURL`: `${window.location.origin}/login`
- `disableRedirect: true`, followed by `window.location.assign(data.url)`

Required external configuration:

| Environment | Google OAuth callback URI | Backend env alignment |
|---|---|---|
| Local development | `http://localhost:8000/api/v1/auth/callback/google` | `BETTER_AUTH_URL=http://localhost:8000`, `CLIENT_URL=http://localhost:3000` |
| Production | `https://krishihaat-lemon.vercel.app/api/v1/auth/callback/google` | `BETTER_AUTH_URL` and `CLIENT_URL` both set to `https://krishihaat-lemon.vercel.app`; `NEXT_PUBLIC_BETTER_AUTH_URL` set to the same frontend origin |

Google client credentials belong only in the backend environment (`GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET`, with legacy `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` accepted). Register the matching callback URI in Google Cloud Console.

### Route protection

- **`src/proxy.ts`** is the Next.js 16 Proxy (the replacement for `middleware.ts`). It matches `/dashboard/:path*`, `/login`, and `/register`. When a `session_token` cookie is present, it forwards the cookie to the backend's `get-session` endpoint and trusts only the returned user role.
  - Unauthenticated dashboard visits redirect to `/login?returnTo=...`.
  - Signed-in users visiting `/login` or `/register` redirect to a safe `returnTo` or their role home.
  - Users entering another role's dashboard redirect to their own role home.
  - Allowed dashboard responses set `Cache-Control: no-store`.
  - If the backend session lookup is unavailable, the proxy fails open rather than wrongly logging out a valid user; the client guard and Express authorization still apply.
- **`ProtectedRoute`** provides a client-side guard with a session refetch before redirecting.
- Neither guard is a security boundary. The Express API enforces authentication and authorization on every protected request.

## Scripts

All scripts are defined in `package.json`:

| Command | What it does |
|---|---|
| `npm run dev` | Starts `next dev` with Turbopack on port `3000`. |
| `npm run build` | Creates a production build. |
| `npm run start` | Starts the production server from a completed build. |
| `npm run lint` | Runs ESLint with the flat config in `eslint.config.mjs`. |
| `npx tsc --noEmit` | Type-checks the project. There is no `typecheck` npm script; run this command manually. |

There is currently **no test runner** configured (no Vitest or Playwright scripts/dependencies). Before considering a change complete, run `npm run lint` and `npx tsc --noEmit`; run `npm run build` when the change is structural or touches routing/config.

## Build and Deployment

The documented production target is Vercel, paired with the Express backend on Vercel.

### Build locally

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

### Vercel production setup

1. Deploy the backend first and note its HTTPS origin (`https://krishi-haat-server-tau.vercel.app` in the documented setup).
2. Import this repository into Vercel.
3. Set the production environment variables:

   ```env
   NEXT_PUBLIC_BETTER_AUTH_URL=https://krishihaat-lemon.vercel.app
   NEXT_PUBLIC_SITE_URL=https://krishihaat-lemon.vercel.app
   API_PROXY_TARGET=https://krishi-haat-server-tau.vercel.app
   API_ORIGIN=https://krishi-haat-server-tau.vercel.app
   ```

4. Configure the backend environment so its `BETTER_AUTH_URL` and `CLIENT_URL` equal the frontend HTTPS origin, and add the production Google callback URI `<frontend origin>/api/v1/auth/callback/google` in Google Cloud Console.
5. Confirm the backend has MongoDB, Better Auth, Google OAuth, Stripe, ImgBB, and Groq environment values configured. See the [backend README](https://github.com/atikhasananik/KrishiHaat-Server) for the full server setup and Stripe webhook configuration.
6. Redeploy both applications after changing environment variables. Changing `NEXT_PUBLIC_*` values requires a new frontend build because they are embedded at build time.

### Runtime behavior

- In Vercel production, `next.config.ts` requires `API_PROXY_TARGET` and creates the rewrite `/api/v1/:path*` → `${API_PROXY_TARGET}/api/v1/:path*`.
- If the backend origin is changed, update `API_PROXY_TARGET` and `API_ORIGIN` on the frontend and `CLIENT_URL` / `BETTER_AUTH_URL` (plus Google callback registration) as applicable.
- `src/proxy.ts` uses `API_ORIGIN` for server-side session-role checks in production; without it, role redirects are disabled and the client guard/Express authorization remain in control.
- `NEXT_PUBLIC_SITE_URL` controls canonical URLs and social previews; keep it aligned with the deployed frontend origin.

## Krishi AI Assistant

Krishi AI lives at **`/ai-assistant`** (navbar “AI Assistant”). It is a ChatGPT-style full-page chat with per-account saved history (database, with a localStorage cache), suggested prompts, markdown rendering, batch cards, a typing indicator, and retry on failure.

**Login is required.** The backend allows Buyer and Operator accounts; guests and Admin accounts are rejected. The browser never calls Groq directly and no API key exists on the client.

How it communicates:

```text
Browser (/ai-assistant page)
  → POST /api/v1/ai/chat
      { conversationId, messages: [{ role, content }, ...] }
      Bearer JWT via lib/api apiFetch; recent history capped at 20 messages
  → KrishiHaat Express server (modules/ai)
      adds its server-owned system prompt + live open-batch context
  → Groq API (server-side only; GROQ_API_KEY never reaches the browser)
  → { success, message, data: { reply, intent, batches } }
  → assistant reply + linked batch cards
```

Saved-history endpoints used by the client through `apiFetch`:

- `GET /api/v1/ai/conversations` — newest conversations for the signed-in account.
- `GET /api/v1/ai/conversations/:id` — one own conversation.
- `DELETE /api/v1/ai/conversations/:id` — delete one own conversation.

The client transport is `src/lib/ai-assistant/groq-chat-service.ts`; conversation state lives in `src/hooks/useKrishiAiChat.ts`. Local caching uses the versioned key `krishihaat:ai-chat:v1` (up to 20 conversations and 100 messages per conversation) and is best-effort only; server history is the source of truth.

No client environment variable is needed for AI. To enable live replies, set `GROQ_API_KEY` (and optionally `GROQ_MODEL`, default `openai/gpt-oss-120b`) in the **backend's** `.env` and restart the server — see [KrishiHaat-Server](https://github.com/atikhasananik/KrishiHaat-Server).

## Asset Credits

- Hero photograph (`public/images/krishihaat-hero.webp`): "Farmer Holding Basket with Fresh Harvest of Fruits and Vegetables" via Pexels (photo 4975353), used under the Pexels License (free commercial use; attribution appreciated, not required). Photographer credited by same-series attribution to Gustavo Fring — see `docs/07-design/DESIGN-DIRECTION.md` §24 for source, licence, and verification caveats.

## Scope Notes and Not Implemented Here

- **Backend logic is not in this repository.** Pricing, totals, stock decrementing, payment verification, role checks, ownership scoping, and MongoDB access are implemented in the Express server. Do not add those rules to client components.
- **No frontend test suite is configured.** Use `npm run lint`, `npx tsc --noEmit`, and `npm run build` for verification.
- **Homepage buyer testimonials are placeholder data.** `src/components/home/buyer-testimonials/mock-testimonials.ts` contains temporary mock content for layout development and is not presented as live review data. Batch reviews and ratings are real API-backed features.
- **No direct provider integrations in the browser.** The client does not call Groq, ImgBB, Stripe, or MongoDB directly, and does not hold provider secrets.
- **Payment redirects are informational.** `/payment/success` and `/payment/fail` do not mark orders paid; only the backend's validated Stripe verification/webhook flow changes payment and order state.
- **No admin self-registration.** Admin access is derived from the backend's `SUPER_ADMIN_EMAIL`; the client only displays the resulting role.
- **No automated Stripe refund action in the UI.** The backend records `refund_pending` on orders that require manual refund follow-up.

## Related Repositories and Documentation

- **Backend API:** [https://github.com/atikhasananik/KrishiHaat-Server](https://github.com/atikhasananik/KrishiHaat-Server) — local sibling directory `../KrishiHaat-Server/`.
- **Backend README:** endpoint contracts, environment variables, database collections/indexes, auth/roles, Krishi AI, Stripe webhook flow, and deployment details.
- **Project documentation in this repository:**
  - `docs/PROJECT-CONTEXT.md` — project map and reading order.
  - `docs/04-architecture/` — architecture, API spec, authentication, authorization, database.
  - `docs/07-design/` — design direction and component/page plans.
  - `docs/decisions/` — ADRs, including ADR-014 (same-origin OAuth/API proxy), ADR-015 (ratings and reviews), ADR-016 (notifications), ADR-017 (wishlist collection), and ADR-018 (internationalization).
  - `docs/QA-SECURITY-AUDIT.md` + `docs/QA-TEST-CASES.md` — 2026 security/SQA audit (30 confirmed findings, 68 test cases) with remediation records for KH-AUD-01 (role privilege escalation) and KH-AUD-02 (batch stock race), both fixed in the server.
