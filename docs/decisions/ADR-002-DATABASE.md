# ADR-002: MongoDB with Mongoose — Five Application Collections

## Status

**Proposed — needs project-owner approval** (see Conflict below before any data-layer code)

| Field | Value |
|---|---|
| Status | **Proposed — needs project-owner approval** (see Conflict below before any data-layer code) |
| Date | 17 Dec 2026 |

> ⚠️ **Conflict requiring owner sign-off:** the assignment + current architecture task mandate **Mongoose** ("Create a Mongoose model for each collection"). The project owner previously instructed: *"I will use MongoDB with their native driver, not Mongoose"* (recorded ASSIGNMENT-ANALYSIS §3.2, SRS FR-065/OD-4). This ADR records the Mongoose option as the baseline **because the current task mandates it**, and the native-driver option as the live alternative. **Do not implement either data layer until the owner confirms one.** The design in DATABASE.md/INDEXES-AND-QUERIES.md is identical under both.

## Context

KrishiHaat needs document persistence for exactly five application collections (`users, crops, batches, orders, payments`), atomic stock decrement (Challenge 4), aggregation statistics, and BetterAuth's own auth collections coexisting in the same database (assignment §Logical Data Design; RESEARCH F-25…F-31).

## Problem

Which MongoDB access layer — Mongoose ODM or the official native driver — given an explicit owner instruction conflicts with the assignment's stated stack? And how is the "exactly five" constraint honoured alongside BetterAuth's tables?

## Decision (Proposed)

**Baseline (pending owner confirmation): MongoDB via Mongoose**, one model per application collection inside its feature module (`*.model.ts`), with BetterAuth's MongoDB adapter owning auth collections. `users` is BetterAuth's user collection (renamed via `modelName:"users"`), additionally modelled read/write-subset by the user module. Index/unique/atomic designs per INDEXES-AND-QUERIES.md.

**Alternative held open:** native driver (`mongodb` ^7.10.1, already installed) with per-module collection accessors + hand-written validation — functionally equivalent for every query in the catalogue.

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
