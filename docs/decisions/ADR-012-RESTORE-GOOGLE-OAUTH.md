# ADR-012: Restore Google OAuth

## Status

**Accepted** (owner-requested 20 Dec 2026)

| Field | Value |
|---|---|
| Status | **Accepted** |
| Date | 20 Dec 2026 |
| Supersedes | ADR-011 |
| Related | ADR-003 (BetterAuth), ADR-014 (same-origin auth proxy) |

## Context

The owner requested restoring Google sign-in after ADR-011 removed it. Email/password authentication remains available. OAuth credentials are environment-specific and must remain server-only.

## Decision

- Restore the Google sign-in button and BetterAuth Google provider.
- Enable the provider only when both `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET` are configured; keep email/password available regardless.
- Keep OAuth secrets in the Express server environment. Do not expose them through `NEXT_PUBLIC_*` variables or commit them.
- Configure Google authorized redirect URIs as `http://localhost:8000/api/v1/auth/callback/google` for local development and `<production frontend origin>/api/v1/auth/callback/google` in production. The callback is routed to Express through the same-origin Next rewrite; the Express server's `BETTER_AUTH_URL` is the frontend origin.
- Existing user/account records are not modified; BetterAuth continues using the same Google provider identifier.

## Consequences

- Google-only users can sign in again when valid OAuth credentials and redirect URIs are configured.
- The project again satisfies the Google-login requirement (FR-AUTH-06 / FR-047 / AC-008).
- Development without OAuth credentials can still use email/password. Production requires a complete OAuth credential pair and fails at startup if it is missing.
