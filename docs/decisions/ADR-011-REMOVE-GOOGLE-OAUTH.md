# ADR-011: Remove Google OAuth

## Status

**Superseded by ADR-012** (20 Dec 2026)

| Field | Value |
|---|---|
| Status | **Superseded** |
| Date | 20 Dec 2026 |
| Amends | ADR-003 (Google provider only); PRD FR-AUTH-06 and SRS FR-047 |
| Related | ADR-009 (same-origin API proxy remains in effect) |

## Context

The owner requested removing Google sign-in from KrishiHaat. The project still needs BetterAuth email/password sessions and JWT issuance for protected APIs.

## Decision

- Authentication is email/password only. Remove the Google login UI, client error handling, BetterAuth Google provider configuration, and Google OAuth environment variables from examples and local server configuration.
- Keep email/password registration, login, sessions, JWTs, and all existing user/account records.
- Do not delete Google-linked account data or convert it automatically. Accounts that have no password-based sign-in method may be inaccessible until a separate recovery process is provided.
- Remove the Google OAuth callback from the API contract and mark the related product requirement and test as removed.

## Consequences

- Google-only accounts can no longer authenticate through Google; the existing account data remains untouched.
- The product intentionally diverges from the original assignment's Google-login requirement (FR-AUTH-06 / FR-047 / AC-008 / TC-008).
- Google OAuth credentials and redirect URI configuration are no longer required by the applications. Remove their unused variables from the Express deployment after deploying this change.
- ADR-009's same-origin API proxy remains necessary for first-party BetterAuth session cookies and browser API calls.

This decision was reversed by ADR-012. Google sign-in and its backend provider are restored.
