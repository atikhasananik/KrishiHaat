# ADR-006: Groq as the Krishi AI Provider (Server-Only, Guest-Accessible)

## Status

**Accepted** (owner-approved 19 Dec 2026: Groq via the Express server replaces the planned Gemini integration; the chat endpoint is public, guests included)

| Field | Value |
|---|---|
| Status | **Accepted** (owner-approved 19 Dec 2026) |
| Date | 19 Dec 2026 |
| Supersedes | Provider sentence of SRS FR-081/082 and AC-063 (Gemini); API-SPEC §5 chat contract + D-API-5 auth decision |

## Context

The assignment-era design specified Google Gemini behind `POST /api/v1/ai/chat` (JWT `user`, `{message, conversationId}` → `{reply, conversationId}`), with server-side grounding in live batches (AC-060). The owner directed a switch to **Groq** (official `groq-sdk`, `GROQ_API_KEY`/`GROQ_MODEL` server env) and guest access (“all people, also guests”), with the existing frontend chat UI at `/ai-assistant` as the only entry point. Hard invariants hold throughout: the key is server-env only, the browser never calls a provider directly, and responses use the standard envelope.

## Decision

1. **Provider: Groq, server-only.** `src/config/groq.config.ts` lazily builds one `groq-sdk` client from `GROQ_API_KEY` (model from `GROQ_MODEL`, default `openai/gpt-oss-120b` — verified available on the owner account 19 Dec 2026; `llama-3.3-70b-versatile` returned Groq 404 there). Missing key ⇒ endpoint returns a friendly 502 and the server logs `NOT configured` (ImgBB precedent) — the rest of the API is unaffected. Key material never appears in client code, bundles, logs, or responses.
2. **Contract: stateless message history.** `POST /api/v1/ai/chat` accepts `{messages: [{role: "user"|"assistant", content}]}` (1–50 items, ≤2000 chars each, last = user; unknown fields and any client `system` role rejected) and returns `{success, message, data:{reply}}`. The server always prepends its own system prompt (`ai.system-prompt.ts`). Nothing is stored in MongoDB for chat; the client resends the last 20 messages per request.
3. **Guest access + rate limit.** The endpoint is **public** (no JWT/role gate) by owner decision, superseding D-API-5. Anonymous abuse is bounded by `express-rate-limit` on this route only (20 req/min/IP → envelope 429) plus the validation caps and Groq-side quota errors mapped to friendly 502s.
4. **Live grounding, limited.** Before each completion the service loads ≤12 soonest-harvest open batches (`status:"open"`, `availableKg>0`) and appends them as compact context lines. The prompt forbids inventing availability/prices beyond that list and forbids recommending sold-out/closed batches — satisfying AC-060’s “real open batches only” for recommendations without a search tool. DB failure degrades to an honest “unavailable” context note; chat never fails on grounding errors.
5. **Errors stay friendly.** Provider 429/timeout/auth/network failures become generic 502 messages (status-only server log); validation failures are 400 with per-field `errors`. No stack traces, provider payloads, or credentials leak.

## Alternatives Considered

| Alternative | Why rejected |
|---|---|
| Keep Gemini per SRS/AC-063 | Owner directed Groq; provider is an implementation detail behind the server seam — swap recorded here instead of silently drifting docs |
| JWT-required chat (API-SPEC D-API-5 leaning) | Owner requires guest access (“all people, also guests”); stateless chat holds no per-user data, so auth adds friction without protecting data — rate limiting protects the quota instead |
| Persist conversations in MongoDB | Task scope is stateless; a 6th collection would also breach the five-collection invariant |
| Per-question batch search tool / relevance parsing | Overengineering for this phase; a capped soonest-first list + strict prompt grounding is simple, testable, and beginner-readable |

## Consequences

- AC-060 (grounded recommendations) is now satisfiable for batch questions; AC-061 (honest no-match/off-topic) rests on the system prompt; AC-063 is reworded provider-neutral (“server-only AI provider, zero browser→provider calls”).
- Switching models/providers later touches only `groq.config.ts` + this ADR; the client contract (`{messages} → {reply}`) is provider-independent.
- Public AI access cost/abuse risk is accepted and bounded by the per-IP limiter + Groq quota handling; revisit if examiner-day abuse appears (per-user limits would need the auth decision reopened).
