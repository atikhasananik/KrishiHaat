# ADR-017: Dedicated Wishlist Collection

## Status

**Accepted — explicitly owner-approved scope exception**

| Field | Value |
|---|---|
| Status | Accepted |
| Scope | Buyer wishlist / saved harvest batches |
| Related | ADR-002 (native MongoDB driver), ADR-016 (notifications collection) |

## Context

Buyers need to save harvest batches for later and check saved state from
batch cards, the batch detail page, and a dashboard page. The owner
explicitly requested this feature with a separate collection. The
established five core collections (`users, crops, batches, orders,
payments`) plus the sanctioned `ai_conversations` (ADR-007) and
`notifications` (ADR-016) exceptions remain unchanged; `wishlists` is an
additional, explicitly approved exception recorded here.

## Decision

- Add a dedicated `wishlists` collection holding only references:
  `{ userId, batchId, createdAt, updatedAt }`. Batch details are never
  copied into wishlist documents; they are resolved live from `batches`
  at read time so status/availability can never go stale.
- `userId` is derived server-side from the verified principal on every
  request; the client never supplies it. All endpoints require
  `verifyToken` + buyer role (`requireUser`); operators and admins get
  403 and cannot read or modify any user's wishlist.
- One save per (user, batch): unique compound index `{ userId: 1,
  batchId: 1 }`. Duplicate save is idempotent (returns existing state).
- Any existing batch may be saved regardless of status; ordering rules
  are unchanged (open batches only, enforced by the orders module).
- A saved batch that is later deleted resolves to `batch: null` in list
  responses so the UI can present it as unavailable rather than
  silently dropping the user's save.
- Indexes: `unique_user_batch_wishlist` (unique) and
  `wishlists_user_created_idx` (`{ userId: 1, createdAt: -1, _id: -1 }`).
