# Security — KrishiHaat (index page)

> **Status:** Index/pointer page (filled during Milestone-0 audit, 2026-12-17). The substantive security normatives live in the linked documents below — this file adds no new requirements.

| Topic | Normative source |
|---|---|
| AuthN configuration (BetterAuth, sessions, JWT issuance) | `../04-architecture/AUTHENTICATION.md` |
| AuthZ (roles, ownership, middleware chain) | `../04-architecture/AUTHORIZATION.md` |
| Software security requirements (NFR-012…017) | `../02-requirements/SRS.md` §15 |
| Payment security (validation, idempotency, secrets) | `../05-business-workflows/PAYMENT-FLOW.md` §11 |
| Framework security facts (Express 5 errors, Helmet/TLS, OWASP auth/authz) | `../03-research/TECHNICAL-RESEARCH.md` F-23/F-24/F-39/F-40 + `DOCUMENTATION-REGISTER.md` SRC-16/17/31/32 |
| Acceptance/security probes | `../02-requirements/ACCEPTANCE-CRITERIA.md` AC-011…016, AC-049…052, AC-063…065, AC-070; `../08-testing/CRITICAL-TEST-CASES.md` TC-011/012 |

A full standalone security design (extending these sources with deployment-specific hardening) remains a pre-implementation task if the owner wants one; nothing in the current design depends on unwritten content here.
