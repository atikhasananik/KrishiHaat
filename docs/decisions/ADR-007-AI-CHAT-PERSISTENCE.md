# ADR-007: Login-Only Krishi AI with DB-Persisted Conversations

## Status

**Accepted** (owner-approved 19 Dec 2026: only logged-in users may use Krishi AI; chat history is saved to MongoDB per account)

| Field | Value |
|---|---|
| Status | **Accepted** (owner-approved 19 Dec 2026) |
| Date | 19 Dec 2026 |
| Supersedes | ADR-006 guest-access clause; the exactly-5-collections invariant (DATABASE §1, PROJECT-CONTEXT §5/§10) for this one collection |

## Context

ADR-006 made `POST /api/v1/ai/chat` public for guests with stateless history (client resends context; browser localStorage only). The owner then directed: (1) **only logged-in users** may use the AI feature, and (2) **chat history must be saved to the database** instead of browser storage/memory — so a user’s conversations follow their account across devices.

## Decision

1. **Login-only access.** `POST /api/v1/ai/chat` and the conversation endpoints require `verifyToken` + `requireRole("user", "operator")` (admins receive the friendly 403; the UI shows login/admin notices instead of a composer). Guests receive 401 from the API and a login card in the UI (`/login?returnTo=/ai-assistant`). The per-IP rate limiter (20/min) is unchanged.
2. **Sixth collection `ai_conversations`** (the sole sanctioned exception to the five-collection invariant): `{conversationId (client UUID), userEmail (token snapshot — scoping key), title, messages:[{role, content, createdAt}], createdAt, updatedAt}`. Indexes: unique `{userEmail:1, conversationId:1}`, `{userEmail:1, updatedAt:-1}`.
3. **Persistence semantics.** On each successful exchange the service upserts the full transcript (client history + new reply) under `(conversationId, userEmail)` — replace, not append, so retries/deletes stay idempotent and the next successful send heals any earlier gap. Failed generations persist nothing. Persistence failure never loses the reply (logged server-side; the client keeps its local copy).
4. **Endpoints** (all login-only, email-scoped, others’ ids ⇒ 404): `GET /ai/conversations` (newest first, ≤20), `GET /ai/conversations/:id`, `DELETE /ai/conversations/:id`. The chat request now requires `conversationId` (≤64 chars) alongside `messages`.
5. **Client.** Transport uses the authed `apiFetch`; saved server history hydrates the hook on login (localStorage remains a cache/fallback; legacy local-only chats migrate opportunistically on their next successful send). Wire history is defensively sanitised client-side (non-error, non-empty, ≤2000 chars each, last 20, ends with user) so restored legacy history cannot trip validation (the observed 400s).

## Alternatives Considered

| Alternative | Why rejected |
|---|---|
| Anonymous device-id storage for guests | A bearer UUID in localStorage is effectively a shared secret with no revocation story; owner chose login-only |
| Embed history in the `users` document | Unbounded growth in a hot auth document; every chat write would touch the identity record |
| Append-only per-message writes | More endpoints and failure modes (partial exchanges) for no benefit at this scale; replace-upsert is idempotent |

## Consequences

- Chat history is account-bound and cross-device; deleting a conversation removes the server document (client cache follows).
- Guest conversion changes: logged-out visitors see the login card; previously local-only guest/mock-era chats are superseded by server history once saved conversations exist.
- The five-collection invariant now reads “5 + `ai_conversations` (ADR-007)” in DATABASE/PROJECT-CONTEXT; any further collection still needs its own superseding ADR.
- Groq grounding, system prompt, rate limiting, and provider error mapping are unchanged (ADR-006).
