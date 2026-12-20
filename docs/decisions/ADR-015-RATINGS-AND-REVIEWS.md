# ADR-015: Verified Ratings and Reviews

## Status

**Accepted — explicitly owner-approved scope exception**

| Field | Value |
|---|---|
| Status | Accepted |
| Scope | Post-delivery buyer ratings, reviews, and farm rating summaries |
| Related | ADR-002 (native MongoDB driver), ADR-007 (AI history collection) |

## Context

Ratings and reviews are optional in the assignment and PRD §13 defers optional
features until the release gate. The owner explicitly requested this feature
before that gate is recorded as passed and approved a dedicated collection.
This ADR records that exception without changing the release gate or claiming
the feature is required for assignment marks.

Each order contains one `batchId`, `buyerEmail`, `operatorEmail`, and `farmName`.
There is no farm entity or user ObjectId reference in the application model.
One review per order therefore also means one review per purchased batch.

## Decision

- Add a `reviews` application collection. The established five core
  collections and the ADR-007 `ai_conversations` exception remain unchanged;
  `reviews` is a second, explicitly approved exception.
- Use `buyerEmail` and `operatorEmail` snapshots for scoping and aggregation.
  Do not add `buyerId` or `farmId` fields.
- Accept only a buyer's own order when both `status='delivered'` and
  `paymentStatus='paid'`. The client supplies only `orderId`, `rating`, and
  `comment`; the service derives all identities and batch/farm data from the
  saved order.
- Enforce one review per order with a unique MongoDB index on `orderId`.
  Reviews are immutable in v1; `updatedAt` is set at creation and no update or
  delete endpoint is introduced.
- Validate integer ratings from 1 through 5 and trimmed comments from 10
  through 500 characters. A created review is a verified purchase because
  delivery and payment are server-checked.
- Public review responses expose only rating, comment, creation date, verified
  purchase status, and a minimized display name (first name plus last initial).
  They never expose buyer email or full name.
- Calculate farm averages and counts from reviews grouped by `operatorEmail`.
  Do not store cached rating counters; attach grouped results to the current
  public batch page and return zeroes for farms without reviews.

## Consequences

- The application has five core collections plus two sanctioned exceptions:
  `ai_conversations` (ADR-007) and `reviews` (this ADR). Any further
  application collection still requires an owner-approved superseding ADR.
- Review creation and farm summaries remain server-authoritative. Existing
  order state, inventory, payment, and batch filtering/pagination behavior do
  not change.
- A unique-index conflict is returned as 409, including concurrent duplicate
  submissions. The index is created by the existing startup index initializer.
- The review feature remains optional for assignment scoring; this owner
  exception does not waive PRD §10 release criteria.
