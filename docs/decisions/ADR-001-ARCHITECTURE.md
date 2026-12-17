# ADR-001: Separate Frontend and Backend Applications

## Status

**Accepted** (mandated by assignment: "Separate Express.js backend"; Next.js client)

| Field | Value |
|---|---|
| Status | **Accepted** (mandated by assignment: "Separate Express.js backend"; Next.js client) |
| Date | 17 Dec 2026 |

## Context

KrishiHaat needs a Next.js App Router client (public pages + three dashboards) and a backend enforcing role-based security, SSLCommerz callbacks, inventory atomicity and Gemini calls (assignment stack; ARCHITECTURE.md; RESEARCH F-01…F-06). Two scaffolds already exist as separate folders/packages (`krishihaat/`, `KrishiHaat-Server/`).

## Problem

Where should API/business logic live: inside Next.js (route handlers), or in a separate Express application? The choice determines deployment shape, where secrets and payment/AI integrations can safely live, and how the mandated JWT/middleware model (Challenge 2) is expressed.

## Decision

**Two separate deployables:** (1) Next.js client (Vercel), presentation + UX guards only; (2) Express 5 TypeScript server (public HTTPS) owning all business rules, BetterAuth hosting, JWT verification, payment callbacks/IPN, Gemini calls and MongoDB access. Communication is REST/JSON under `/api/v1` (browser callbacks redirect back to the client). No microservices; one server process, feature-modular internally.

## Alternatives Considered

| Alternative | Why rejected |
|---|---|
| Next.js-only with Route Handlers as the API | Violates the assignment's separate-backend requirement; also Next route handlers can't host long-lived payment-callback/IPN listeners as naturally, and Challenge 2's Express middleware pattern (Module 62) would not be demonstrated. (Mechanically possible per F-04 — rejected on requirement/architecture grounds, not capability.) |
| Microservices (auth/payment/ai as services) | Explicitly against task rules ("do not use microservices"); operational complexity unjustified at this scale. |
| Shared monorepo package for types/constants | Avoided deliberately: two deployables with mirrored constants (district list) — avoids build coupling for a two-app student-scale system. |

## Reasons for the Decision

- Assignment mandate + pre-existing separate scaffolds (lowest-risk path).
- Secrets boundary: Gemini key, SSLCommerz credentials, JWT/BetterAuth secrets exist only on the server (F-37) — impossible to guarantee with client-adjacent route handlers deployed to the same edge app.
- Payment callbacks/IPN and JWT middleware are natural Express citizens (F-23/F-24); the exact Challenge-2 middleware chain maps 1:1.
- Independent deployment/scaling of client (Vercel) and API (public HTTPS host) matches assignment deployment checklist.

## Advantages

- Clear security boundary; server is the single enforcement point (F-40).
- Independent release cadence; client rebuilds don't touch payment paths.
- Examiner-visible modular Express codebase as the brief requires.

## Disadvantages

- Two deployments, two env sets, CORS + cross-origin cookie/JWT plumbing to configure and test (AC-070/071).
- Cold-start/latency hop client→API on every data fetch (accepted; SSR fetches server-side where useful).
- Duplicated small constants (districts/enums) must be kept in sync by review.

## Consequences

- FOLDER-STRUCTURE two-tree layout is normative; `lib/api.ts` is the only client→server path.
- Proxy (Next 16 middleware rename, F-05) may be used only as optimistic UX redirects — never as the auth boundary.
- Any future move to Next route handlers requires superseding this ADR and re-checking assignment compliance.
