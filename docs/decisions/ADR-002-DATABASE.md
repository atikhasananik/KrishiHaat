# ADR-002: MongoDB Access Layer — Five Application Collections

## Status

**Accepted (18 Dec 2026) — native MongoDB driver.** The project owner confirmed in the dashboard implementation brief: *"Use the official MongoDB Node.js Driver. Never use Mongoose."* The Mongoose analysis below is kept as decision history.

| Field | Value |
|---|---|
| Status | **Accepted** — native driver (`mongodb` ^7.10.1), no ODM |
| Date | 17 Dec 2026 (proposed) · 18 Dec 2026 (owner decision) |

> ✅ **Owner decision (18 Dec 2026):** use the official MongoDB Node.js driver for all five application collections. No Mongoose models are written. `users` remains BetterAuth's adapter-owned collection; the other modules use typed collection accessors (`db.collection<Document>("name")`) with hand-written validators. Exactly five application collections still holds, with BetterAuth's `session/account/verification/jwks` as infrastructure outside the count.

## Context

KrishiHaat needs document persistence for exactly five application collections (`users, crops, batches, orders, payments`), atomic stock decrement (Challenge 4), aggregation statistics, and BetterAuth's own auth collections coexisting in the same database (assignment §Logical Data Design; RESEARCH F-25…F-31).

## Problem

Which MongoDB access layer — Mongoose ODM or the official native driver — given an explicit owner instruction conflicts with the assignment's stated stack? And how is the "exactly five" constraint honoured alongside BetterAuth's tables?

## Decision

**Accepted (18 Dec 2026): MongoDB via the official native driver** (`mongodb` ^7.10.1), one typed collection accessor per application collection inside its feature module (`*.model.ts`), with BetterAuth's MongoDB adapter owning auth collections. `users` is BetterAuth's user collection (renamed via `modelName:"users"`), additionally read/written by the user module. Hand-written validators replace ODM schema casting. Index/unique/atomic designs per INDEXES-AND-QUERIES.md.

**Rejected alternative:** Mongoose ODM (the assignment's literal wording), overruled by the owner's explicit instruction.

## Alternatives Considered

| Alternative | Trade-off summary |
|---|---|
| **Mongoose (proposed baseline)** | Assignment-literal compliance; batteries included: schema casting/defaults/enums, validators, auto `_id`, index management (F-31). Costs: magic (autoIndex in prod, update-validator caveats — validators skip `$inc`, F-31), second abstraction over the driver BetterAuth already uses. |
| **Native driver (owner's earlier instruction)** | Full control, no ODM magic, matches adapter's own layer; but every Mongoose convenience must be rebuilt: casting, validation (enums/ranges/future-date), index creation discipline, ObjectId guards (F-31 enumeration). Examiner risk is the mirror image: deviates from brief wording. |
| PostgreSQL/relational | Rejected: assignment mandates MongoDB; document+snapshots fit the domain; BetterAuth Mongo adapter is first-class (F-14). |

## Reasons for the Decision (for the proposed baseline)

- The current task's Mandatory Architecture explicitly lists "MongoDB + Mongoose", and the brief's tech stack says "MongoDB with Mongoose… Create a Mongoose model for each".
- Challenge-critical operations (atomic `findOneAndUpdate`, aggregations) exist identically in Mongoose (F-26/F-25) — no functional loss vs native.
- Schema-level enums/defaults encode DATABASE.md rules close to the data, reducing service-code duplication across modules.

## Advantages

- Examiner-literal compliance; fastest path to models/indexes from the design docs.
- Type inference from schemas; built-in validators for static rules (required/enum/min/max).

## Disadvantages

- Directly contradicts the owner's recorded native-driver instruction — **unresolved until sign-off above**.
- Mongoose caveats must be actively managed: disable `autoIndex` in production (F-31), don't rely on update validators for stock decrements (`$inc` skips them), unique is an index not a validator (build-timing race, F-31).
- Abstraction over the same driver BetterAuth uses — two mental models in one codebase (mitigated: auth collections stay adapter-owned, untouched by Mongoose).

## Consequences

- **If accepted:** FOLDER-STRUCTURE `*.model.ts` files are implemented as Mongoose models; `users` subset-model rules (DATABASE §3) apply; seed creates indexes before traffic.
- **If rejected (native chosen):** replace each `models/` layer with collection accessors per SRS FR-065; DATABASE/INDEXES designs, indexes, atomic patterns and all upper layers unchanged; update ARCHITECTURE.md conflict box, SRS FR-065, FOLDER-STRUCTURE note — and record the deviation rationale in README for the examiner.
- Either way: **exactly five application collections**; BetterAuth collections (`session, account, verification, jwks`) are infrastructure outside the count (assignment rule), and no sixth application collection (audit/cart/notifications) may be added without superseding this ADR.
