# ADR-012: Restore Google OAuth

## Status

**Accepted** (owner-requested 20 Dec 2026)

| Field | Value |
|---|---|
| Status | **Accepted** |
| Date | 20 Dec 2026 |
| Supersedes | ADR-011 |
| Related | ADR-003 (BetterAuth), ADR-009 (same-origin API proxy) |

## Context

The owner requested restoring Google sign-in after ADR-011 removed it. Email/password authentication remains available. OAuth credentials are environment-specific and must remain server-only.

## Decision

- Restore the Google sign-in button and BetterAuth Google provider.
- Enable the provider only when both `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET` are configured; keep email/password available regardless.
- Keep OAuth secrets in the Express server environment. Do not expose them through `NEXT_PUBLIC_*` variables or commit them.
- Configure Google authorized redirect URIs as `http://localhost:8000/api/v1/auth/callback/google` for local development and `<production client origin>/api/v1/auth/callback/google` in production. Production uses the client origin because ADR-009 proxies auth requests to Express under that origin.
- Existing user/account records are not modified; BetterAuth continues using the same Google provider identifier.

## Consequences

- Google-only users can sign in again when valid OAuth credentials and redirect URIs are configured.
- The project again satisfies the Google-login requirement (FR-AUTH-06 / FR-047 / AC-008).
- Deployments without both provider credentials retain email/password login, but Google sign-in cannot be started.
