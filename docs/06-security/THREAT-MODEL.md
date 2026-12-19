# Threat Model — KrishiHaat (index page)

> **Status:** Index/pointer page (filled during Milestone-0 audit, 2026-12-17). Threats and mitigations are currently distributed across the linked design docs; this file inventories them without adding new requirements.

| Threat | Mitigation (where designed) |
|---|---|
| Role escalation at registration (`admin` self-signup) | Server hook sanitisation — AUTHENTICATION.md §3.1, AC-003 |
| Stolen/forged JWT, cross-role API access | JWKS verification + DB role re-read, 401/403 matrix — AUTHORIZATION.md, AC-011/012 |
| Unverified operator selling | `isVerified` gate on batch writes — BRD BR-021, AC-013 |
| IDOR (other user's order/batch by id) | Token-email scoping + service ownership checks — AC-024/030/054 |
| Price tampering (client-supplied amounts) | Server-computed totals — BRD BR-024, AC-043/052 |
| Overselling / double-charge confirmation | Atomic stock guard + partial-unique VALID + conditional transitions — PAYMENT-FLOW §8, AC-045/048 |
| Forged payment notification | Verify Stripe signature over raw bytes; match session/order/amount/currency — PAYMENT-FLOW §3, AC-075 |
| Gemini key leakage / client-side AI calls | Server-only module + env key — AC-063, RESEARCH F-37 |
| Session hijack persistence after logout/revocation | Cookie-cache disabled/short — AUTHENTICATION.md §5, AC-010 |
| Secret leakage via repo/bundle/logs | Env-only secrets, gitignore, redacted logging — SRS NFR-012…017, AC-070 |
| User enumeration via login errors | Generic credential messages — RESEARCH F-39 (deviation on duplicate-register messaging noted) |

Full STRIDE-style expansion is a pre-implementation option if the owner commissions it; no design decision currently waits on it.
