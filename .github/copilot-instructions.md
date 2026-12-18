# Copilot Instructions

## Repository orientation

- This repository is the **KrishiHaat Next.js 16 client**. It is a separate application from the Express server in `../KrishiHaat-Server/`; do not merge the apps or put server/business logic in this repository.
- Read `docs/PROJECT-CONTEXT.md` before implementation work. Then read the linked normative document for the area being changed:
  - UI/design: `docs/07-design/`
  - API contracts: `docs/04-architecture/API-SPEC.md`
  - auth: `docs/04-architecture/AUTHENTICATION.md` and `AUTHORIZATION.md`
  - data/business rules: `docs/04-architecture/DATABASE.md` plus `docs/05-business-workflows/`
  - requirements/tests: `docs/02-requirements/`, `docs/08-testing/`, and `docs/09-planning/`
- Installed Next.js behavior wins over older course/research notes. Before using a Next.js 16 API, read the relevant guide under `node_modules/next/dist/docs/`. This project uses Next.js 16 App Router, React 19, Tailwind CSS v4, and `motion/react`.
- Keep `AGENTS.md` and its generated Next.js instruction blocks intact.

## Build, lint, type-check, and tests

Run commands from this repository root:

```bash
npm run dev       # Start the Next.js development server
npm run build     # Create a production build
npm start         # Start the production build
npm run lint      # Run ESLint across the project
npx tsc --noEmit  # Run the strict TypeScript check
npx eslint src/path/to/file.tsx
```

For the sibling Express application, use `npm run dev`, `npm run build`, `npm start`, or `npm run typecheck` from `../KrishiHaat-Server/`.

There is currently **no test runner or test script** in this client. Do not run `npm test`. Vitest unit/integration tests and Playwright E2E tests are planned, but the harness is not installed; when adding it, follow `docs/08-testing/TEST-PLAN.md` and `docs/08-testing/CRITICAL-TEST-CASES.md`. A future single Vitest file should be run with `npx vitest run path/to/file.test.ts`; no such command is valid until Vitest is added.

For any change, at minimum run the applicable lint/type-check commands. Run `npm run build` for routing, App Router, or framework-sensitive changes.

## Architecture

- **App Router:** routes live under `src/app/`, grouped into public, auth, and role-specific dashboard areas. Route groups and layouts define the main page shells.
- Public routes are under `src/app/(public)`, auth routes under `src/app/(auth)`, and role dashboards under `src/app/dashboard/{admin,operator,user}`. Shared dashboard shells belong in `src/components/dashboard/shell/`.
- **Components:** feature UI lives under `src/components/{batches,dashboard,home,layout,auth,forms,payment}/`; cross-feature primitives live in `src/components/ui/`.
- Route aliases in `next.config.ts` map legacy harvest URLs to the canonical batch routes. Preserve those aliases or update them together with dashboard navigation.
- **API facade:** all REST calls must use `@/lib/api`. Domain modules are in `src/lib/api/`, while `src/lib/api/client.ts` owns the server origin, JWT handling, 401 retry, envelope parsing, and public/multipart fetch helpers. Do not scatter direct `fetch("${API_BASE_URL}...")` calls through components.
- **Better Auth:** `src/lib/auth/auth-client.ts` is the only Better Auth client entry point. It uses the Express server's `/api/v1/auth` base and the JWT plugin.
- **Route protection:** `src/proxy.ts` is Next.js 16 Proxy for dashboard UX redirects and role navigation only. It is not a security boundary; Express JWT verification and database role checks remain authoritative.
- **Styling:** Tailwind v4 is CSS-first via `src/app/globals.css`; there is no Tailwind/PostCSS config. Existing design tokens and fonts are defined by the root layout and global CSS.
- **Server boundary:** `/api/v1` is the REST prefix. The Express server owns validation, authorization, pricing, inventory, payment confirmation, and AI calls. The client may mirror a live order total or field validation for UX, but the server recomputes and rejects authoritatively.

## Project-specific conventions

- **Next.js 16 details:** use the installed Proxy convention rather than assuming `middleware.ts`; route params/search params are handled according to the installed App Router docs. Root layout uses the typed-route `LayoutProps<"/">` form.
- **Imports:** use the `@/* -> src/*` alias for client code rather than deep relative imports.
- **Strict TypeScript:** keep `strict: true`, avoid `any`, and narrow `unknown` boundary values. Domain status and role values are string-literal unions such as `open|dispatched|delivered|cancelled`.
- **Components and files:** React components use PascalCase names and generally PascalCase `.tsx` filenames. Shared utilities use camelCase functions and kebab-case paths where established.
- **API contract:** consume the `{success,message,data|errors}` envelope and the status conventions in `docs/04-architecture/API-SPEC.md`. Render field errors inline and page-level failures through the existing toast/panel patterns; do not use `alert()`.
- **Auth and JWT:** never store the JWT in `localStorage`; use the existing in-memory token cache and Better Auth session cookie. Public catalog data uses `publicFetch`; protected mutations use `apiFetch` or the existing upload helper.
- **Secrets and env:** only `NEXT_PUBLIC_*` values belong in `.env.local`. Server secrets, SSLCommerz credentials, Gemini keys, MongoDB URIs, and Better Auth secrets stay in the sibling server's `.env`. Never log or commit credentials.
- **Money and stock:** never calculate authoritative totals, payment status, or inventory on the client. Quantities are whole kg and the server owns the order total (`qty × pricePerKg + deliveryCharge`).
- **Data layer:** do not add Mongoose models, native Mongo collection accessors, `db.ts`, or other application persistence code until ADR-002 is resolved. There are exactly five application collections: `users`, `crops`, `batches`, `orders`, and `payments`.
- **Behavior changes:** update the corresponding API, database, authentication, workflow, acceptance, or engineering documentation in the same change. Open architecture decisions must not be silently resolved.
- **Git:** work on feature branches; use conventional commit messages and merge commits rather than squash merges.
