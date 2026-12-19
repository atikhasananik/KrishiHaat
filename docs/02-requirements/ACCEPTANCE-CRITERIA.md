# Acceptance Criteria — KrishiHaat

| Field | Value |
|---|---|
| Product | KrishiHaat (Assignment-10, CAT-0008) |
| Version | 1.0 — 17 Dec 2026 · **Planning document: no criterion below has been executed; nothing is marked implemented.** |
| Inputs | Assignment brief · `PRD.md` §8–9 · `BRD.md` (BR-001…057) · `SRS.md` (FR-001…101, NFR-001…023) · `USER-JOURNEYS.md` J1–J9 |
| Execution home | Test cases TC-NNN are planned in `docs/08-testing/TEST-PLAN.md` / `CRITICAL-TEST-CASES.md`; TC numbering mirrors AC numbering here (TC-001 ↔ AC-001, …) |

**How to read:** each row is one testable criterion. **Given** = preconditions (incl. test data) · **When** = user action · **Then** = expected result. *Failure conditions* = observable behaviours that must **not** happen / must be rejected. *Validation rules* = the rule IDs (SRS §12, BRD §6) exercised. Test-data labels (B-1 buyer, O-1 verified operator, O-2 unverified operator, A-1 admin, seed crops/batches) are **planned fixtures**, not real credentials.

**Global preconditions for all web criteria:** client + server running against a seeded test DB; SSLCommerz sandbox for payment rows; browser at desktop width unless stated.

---

## A. Authentication, Registration & Session (FR-043…052, FR-057…059)

| AC | Req ID | Feature | Preconditions (Given) | User action (When) | Expected result (Then) | Failure conditions | Validation rules |
|---|---|---|---|---|---|---|---|
| AC-001 | FR-043, FR-045, FR-052 | Buyer registration happy path | Visitor logged out; district list loaded | Submits valid buyer details (all fields, valid password) | Account stored `role='user'`; success toast; lands on `/dashboard/user` | Account created with wrong role; land on login; no toast | FR-087/088/089; BR-033 |
| AC-002 | FR-044, FR-087, FR-089 | Registration validation | Visitor on `/register` | Submits (a) 5-char password, (b) no-uppercase, (c) no-lowercase, (d) district not in 64-list — separately | Each rejected with inline error under the relevant field; no account created | Accept any violating case; generic-only error with no field indication; account created client-side only but stored (server probe also rejected) | FR-087, FR-089 |
| AC-003 | FR-045, FR-088 | Role sanitisation | Visitor on `/register`; attacker-crafted payload | Submits registration requesting `role='admin'` (and separately an unknown role) | Stored role is `user`; no admin privileges granted | Stored role `admin`/unknown; 500 instead of sanitised create | BR-033 |
| AC-004 | FR-052, FR-062 | Duplicate email | Account with email E exists | Registers again with E | Error toast; no second account with E; original account unchanged | Duplicate stored; success toast; original overwritten | FR-062 uniqueness |
| AC-005 | FR-043, FR-088 | Operator registration | Visitor logged out | Chooses Operator, submits without farm name, then with farm name | Without farm name: inline block. With: stored `role='operator'`, `isVerified=false`, farmName saved; lands on operator dashboard with banner (see AC-013) | Operator account without farmName; `isVerified=true` by default | BR-001/033 |
| AC-006 | FR-046, FR-048 | Email/password login | Registered buyer B-1 exists | Logs in with correct credentials | Session/JWT established; lands on buyer dashboard; navbar shows avatar | Lands on login again; operator/admin dashboard shown | — |
| AC-007 | FR-046 | Wrong credentials | Registered B-1 exists | Logs in with wrong password, then unknown email | Error toast each time; still logged out; no session cookie/JWT usable | Logged in; different behaviour revealing account existence is acceptable only if no session is created — any session = fail | — |
| AC-008 | FR-047 | Google login | Test Google account, never used on site | Completes Google sign-in | Account created/found with `role='user'`; lands on buyer dashboard | Role operator/admin; duplicate account on second Google login | BR-033 |
| AC-009 | FR-048, FR-027 | Return-to after gated login | Logged out; batch Bt open/orderable | Clicks Pre-order (sent to `/login`), logs in as buyer | Returns to Bt details page, order action now usable | Lands on dashboard instead; loses batch context; login loop | BR-022 |
| AC-010 | FR-049, FR-057 | Logged-in guards & reload safety | B-1 logged in | Visits `/login`, then hard-reloads `/dashboard/user/orders` and `…/payments` | `/login` redirects to buyer dashboard; both reloads stay on the target pages with data | Any reload → `/login`; flash-redirect then back; blank page | — |
| AC-011 | FR-051, FR-053 | JWT bearer + 401 | B-1 logged in; valid token captured | (a) Calls protected API with token; (b) without; (c) with tampered token | (a) 2xx; (b)(c) **401**, no data returned | 200 without token; 403 for missing token (must be 401); data leaked in error body | C2 |
| AC-012 | FR-054 | Role middlewares 403 | B-1, O-1, A-1 tokens each valid | Each role calls one endpoint of each other role class (matrix §7) | Own-class calls succeed; cross-class calls return **403** | Any cross-class 2xx; 401 instead of 403 for valid-but-wrong-role | C2 matrix |
| AC-013 | FR-055, FR-058 | Unverified operator gate | O-2 registered unverified | Views operator dashboard; attempts Add-Batch UI + direct batch-create API | Banner text visible; Add-Batch blocked in UI; API returns **403**; can still log in/browse own dashboard | Batch created; no banner; cannot log in at all | BR-001 |
| AC-014 | FR-059 | Admin verify/unverify | O-2 unverified; A-1 logged in | Admin verifies O-2 in Users; O-2 retries batch create; Admin unverifies; retry again | After verify: banner gone, create passes gate. After unverify: create again 403 | Verify needs re-login to take effect; unverify silently allows creates; non-admin can call verify endpoint (must 403) | BR-001 |

## B. Profile (FR-042)

| AC | Req ID | Feature | Preconditions (Given) | User action (When) | Expected result (Then) | Failure conditions | Validation rules |
|---|---|---|---|---|---|---|---|
| AC-015 | FR-042 | Profile update + navbar sync | B-1 and O-1 logged in (separately) | Change name, photo, phone, district, address (O-1 also farmName); save | Values persist (reload profile shows them); navbar + dashboard topbar show new name/photo immediately, no re-login | Stale navbar until re-login; photo is broken URL without error | FR-089, FR-094 |
| AC-016 | FR-042, NFR-017 | Read-only email/role | Any logged-in user | Attempt profile save with tampered email/role payload via API | Email/role unchanged in DB; other fields save normally | Role/email changed by payload | BR-030 |

## C. Crop Management — Admin (FR-014…017)

| AC | Req ID | Feature | Preconditions (Given) | User action (When) | Expected result (Then) | Failure conditions | Validation rules |
|---|---|---|---|---|---|---|---|
| AC-017 | FR-014, FR-015 | Crop create/list | A-1 logged in | Creates crop (unique name, valid category, image, season, description) | Row appears Active in table; crop selectable in operator Add-Batch dropdown | Missing from dropdown while Active; duplicate-key errors | FR-092 |
| AC-018 | FR-014, FR-092 | Crop validation | A-1 logged in; crop "Himsagar Mango" exists | (a) Create duplicate name; (b) create with invalid category | Both rejected with error; count unchanged | Duplicate stored; invalid category stored (would corrupt batch snapshots) | FR-062, FR-092 |
| AC-019 | FR-016 | Deactivate crop | Crop C1 Active; no batch needed | Admin deactivates C1; verified O-1 attempts batch on C1 (UI + API) | C1 shows Inactive, absent from dropdown; API create rejected | Batch created against inactive crop | BR-001 |
| AC-020 | FR-017 | Delete guard | Crop C2 used by ≥1 batch; crop C3 unused | Admin deletes C2, then deletes C3 (with confirmation) | C2 delete rejected + error toast, C2 still listed (deactivate path shown); C3 deleted and gone | C2 deleted orphaning batches; C3 delete without confirmation | BR-029 |

## D. Batch Management & Fulfilment — Operator (FR-018…026)

| AC | Req ID | Feature | Preconditions (Given) | User action (When) | Expected result (Then) | Failure conditions | Validation rules |
|---|---|---|---|---|---|---|---|
| AC-021 | FR-018, FR-019 | Batch create happy path | O-1 verified; ≥1 active crop | Submits valid batch form (future date, positive numbers) | Stored `open`, `availableKg=totalKg`, crop/operator/farm snapshots from crop+session; success toast; batch visible on `/batches` | `availableKg≠totalKg`; snapshots from client payload; batch not public | BR-001/014, FR-066 |
| AC-022 | FR-018, FR-091 | Batch validation | O-1 verified | Submits separately: past harvest date; price 0; totalKg −5; minOrder 0 | Each rejected (client inline + direct API); nothing stored | Any invalid batch stored; only client-side rejection (API accepts) | BR-014, FR-091 |
| AC-023 | FR-019, FR-055 | Create ownership/snapshot integrity | O-1 verified | Submits create with tampered `operatorEmail`/`farmName`/`cropName` | Stored snapshots equal session/crop values, tampered values ignored | Tampered identity stored (would break FR-026 scoping) | BR-030, FR-066 |
| AC-024 | FR-020 | My-batches scoping | O-1 and O-3 (verified) each own batches | O-1 opens My Batches | Only O-1 batches listed, with sold/total, price, status badge correct | O-3 batches visible; sold kg wrong vs orders | BR-030 |
| AC-025 | FR-021 | Edit rules | O-1 batch Bt `open`, 300/2000 kg sold | Edits: totalKg→250 (reject), →300 (accept); then batch dispatched by owner; edit again | 250 rejected with error; 300 saved; post-dispatch edit rejected (UI + API) | Below-sold total stored; dispatched batch editable | BR-007 |
| AC-026 | FR-022 | Delete rules | Bt1 `open` no orders; Bt2 `open` with confirmed order | Deletes Bt1 (confirm modal), attempts Bt2 | Bt1 gone after confirmation; Bt2 delete blocked with error | Bt2 deleted; Bt1 deleted without confirmation | BR-008 |
| AC-027 | FR-023, FR-024 | Dispatch cascade | Bt `open` with confirmed + failed orders | Owner marks Dispatched | Bt=`dispatched`; its confirmed orders=`dispatched`; failed order unchanged | Orders not cascaded; other batch's orders changed; non-owner can dispatch (must 403) | BR-006 |
| AC-028 | FR-023, FR-024 | Deliver cascade + finality | Bt `dispatched` | Owner marks Delivered; then attempts any further transition and `open→delivered` on a fresh batch | Orders=`delivered`; further transitions rejected; fresh `open→delivered` rejected | Delivered batch mutates; skipping dispatch allowed | BR-006 |
| AC-029 | FR-023, FR-025 | Cancel cascade | Bt `open` with paid (confirmed) + unpaid (pending) orders | Owner chooses Cancel Batch, reads warning modal, confirms | Bt=`cancelled`; paid orders=`cancelled`+`refund_pending`; pending order not marked refund_pending; modal cancelled-first path leaves state unchanged | Paid orders stay confirmed; pending marked refund_pending; cancel without modal | BR-006 |
| AC-030 | FR-026 | Buyer list + summary | Bt with ≥3 paid orders from different buyers | Owner opens buyer list | Rows show name/phone/delivery district+address/kg/amount/Statuses; header totals (orders, kg sold, kg left, revenue) arithmetic-match rows | Another operator accesses list (403); totals mismatch | BR-030 |

## E. Public Browsing, Search, Filter, Sort, Pagination (FR-001…013)

| AC | Req ID | Feature | Preconditions (Given) | User action (When) | Expected result (Then) | Failure conditions | Validation rules |
|---|---|---|---|---|---|---|---|
| AC-031 | FR-001…003 | Home page | ≥6 open batches with stock; 1 sold-out `open` batch seeded | Opens `/` logged out | Hero + CTAs (`/batches`, `/register`) render; Motion animation plays on banner/cards; section shows exactly 6 latest open-with-stock (sold-out one excluded); How-It-Works 4 steps + extra section present | Sold-out/inactive batch in section; >6 shown; CTA targets wrong | — |
| AC-032 | FR-004 | Batches grid + states | `open` batches incl. sold-out one; viewport widths 360/768/1280 | Opens `/batches` at each width | 1/2/3 columns respectively; equal card sizes; sold-out card shows Sold Out badge + disabled action; card fields per FR-002 | Columns wrong; unequal heights; sold-out orderable | NFR-002 |
| AC-033 | FR-005 | Batch details content | Bt exists with all fields | Opens `/batches/Bt` logged out | All FR-005 fields render; available/total + progress correct; operator summary shows farm/operator/district | Missing min-order/delivery-charge; progress ≠ available/total | — |
| AC-034 | FR-006 | Not-found handling | App running | Opens `/batches/<bogus-id>` and `/no-such-route` | Custom farm-themed 404 with Back to Home in both cases | Framework default 404; blank/error page; 500 | FR-096 |
| AC-035 | FR-008 | Server-side search | Batches titled/cropped distinctly (e.g. Mango vs Lychee) | Searches `mango` (case variants), then a title substring | Only matching `open` batches returned; response comes from API query (network shows params); client receives only matches | Non-matches present; search works only after full-list download (inspect network = fail) | C1 |
| AC-036 | FR-009 | Filters | Batches across ≥2 categories & districts | Applies category, then district, then both | Each narrows server-side exactly; combined = intersection | Client-only filter; filter ignores other dimension | C1 |
| AC-037 | FR-010 | Sorting | Batches with distinct prices & harvest dates | Selects Price Low→High, High→Low, Harvest Soonest in turn | Orderings match selection exactly (stable for equal keys not required) | Order unchanged; sort applied client-side only | C1 |
| AC-038 | FR-012 | Pagination math | ≥20 matching open batches | Pages 1→2→3 via Next/page numbers; inspects API response | Pages of 9,9,…; `total` & `totalPages` correct; last page partial correct; no overlap/gap between pages | Page size ≠9; total wrong under filters; duplicates across pages | C3 |
| AC-039 | FR-011, FR-013 | URL persistence + reset | As AC-038 | Sets search+filter+sort+page 2, hard-reloads; then changes filter | Reload reproduces identical results/page; filter change returns to page 1 with recomputed totals | Reload loses state; page 2 stale after filter change | C1+C3 |

## F. Pre-Order & Inventory (FR-027…035)

| AC | Req ID | Feature | Preconditions (Given) | User action (When) | Expected result (Then) | Failure conditions | Validation rules |
|---|---|---|---|---|---|---|---|
| AC-040 | FR-027 | Order gating by role/state | Bt open; Bt2 sold out; Bt3 past harvest date; logged-in O-1, A-1, B-1 in turn | Each attempts to order on each batch | B-1: form on Bt, reason-disabled on Bt2/Bt3. O-1/A-1: hidden/disabled + "Only buyers can place orders." Logged-out covered by AC-009 | Operator/admin can open form/submit (UI + API); disabled without reason text | BR-002 |
| AC-041 | FR-028, FR-029 | Form fields + live total | B-1 on Bt (price 120/kg, delivery 60, min 5) | Types quantities 0, 5, 10, 25 | Name/Email read-only; totals show 60, 660, 1260, 3060 respectively (0-qty total explains invalidity, order not submittable) | Editable name/email; arithmetic drift; total only after submit | BR-004 |
| AC-042 | FR-030, FR-090 | Quantity boundaries | Bt min 5, available 100 | Submits qty = 4, 5, 100, 101, 2.5, `abc` — via UI and via direct API (bypassing UI) | 5 and 100 accepted (proceed to payment); all others rejected both paths; rejected attempts create **no** order | Boundary accepted wrongly; API accepts what UI rejects; fractional stored | BR-003 |
| AC-043 | FR-031, FR-093 | Server total + order record | B-1 on Bt | Submits valid order with tampered payload total = 1 | Stored order: `pending`/`unpaid`, unique tranId, snapshots correct, `totalAmount` = server-computed; stock unchanged at this stage | Tampered total stored/charged; tranId duplicated across orders; stock already reduced | BR-004/011, FR-062 |
| AC-044 | FR-032 | No stock change pre-validation | Bt available 100 | Buyer starts order (pending), then payment FAILS (AC-050 path) | Throughout: available remains 100 until/never VALID; order `failed` | Available drops on pending or failed attempt | BR-005 |
| AC-045 | FR-034, FR-035 | Oversell race (Challenge 4) | Bt available = last 10 kg; buyers B-1, B-2 both pay VALID concurrently for 10 kg each (sandbox, parallel) | Both complete gateway success near-simultaneously | Exactly one order `confirmed`/`paid`; other `cancelled`/`refund_pending` with VALID payment retained + sold-out/refund message; final `availableKg=0`, never negative | Both confirmed; negative stock; loser shows normal confirmation; loser payment row deleted | BR-012, C4 |
| AC-046 | FR-033 | Sold-out derivation | Bt reaches available 0 via payment | Buyer opens Bt + `/batches` | Bt still `status='open'` in DB; UI shows Sold Out, ordering disabled with reason; not in Home 6 (FR-002) | Stored status silently became something else; still orderable | BR-005 |

## G. Payments — SSLCommerz (FR-074…080)

| AC | Req ID | Feature | Preconditions (Given) | User action (When) | Expected result (Then) | Failure conditions | Validation rules |
|---|---|---|---|---|---|---|---|
| AC-047 | FR-074, FR-075 | Payment initiation | B-1 submitted valid order (AC-043) | Submits order form | Browser redirects to SSLCommerz GatewayPageURL; init payload amount = server total, currency BDT, `tran_id` = order's; callback URLs = deployed server origin (prod run) / configured origin (local run) — never `localhost` in prod | Amount from client; callbacks to localhost in prod; order not yet persisted when gateway opens | BR-004/011 |
| AC-048 | FR-076, FR-077, FR-079 | Success VALID path | Sandbox success card/bKash test | Pays successfully at gateway | Server validation passes; order `confirmed`/`paid`; VALID payment row (`valId`, method, amount) stored; `availableKg` −qty exactly; lands `/payment/success` showing batch, kg, amount, tranId + My Orders | Confirmed without validation call; payment row missing valId; stock unchanged or double-decremented | BR-005/011 |
| AC-049 | FR-076, FR-080 | Validation mismatch | Order pending with known tranId/amount | Success callback arrives with mismatched amount or tranId (probe) | Order **not** confirmed; no stock change; treated as failed path | Confirmed on browser claim alone; stock decremented | BR-004 |
| AC-050 | FR-078, FR-079 | Payment fail path | Pending order | Fails payment at gateway (sandbox) | Order `failed`; FAILED payment row; stock unchanged; `/payment/fail` states nothing charged + back-to-batch | Order confirmed/pending forever; stock changed; no payment row | BR-011 |
| AC-051 | FR-078, FR-079 | Payment cancel path | Pending order | Cancels at gateway | As AC-050 with CANCELLED row and `/payment/cancel` page | As AC-050 failures | BR-011 |
| AC-052 | FR-080, FR-093 | Amount tamper at init | B-1 on Bt | Direct API init attempt carrying forged lower amount/total | Server charges/stores only its computed total; forged value ignored (or request rejected) — never the forged amount | Forged amount reaches gateway/records | BR-004 |

## H. Tracking, Dashboards & Analytics (FR-036…042)

| AC | Req ID | Feature | Preconditions (Given) | User action (When) | Expected result (Then) | Failure conditions | Validation rules |
|---|---|---|---|---|---|---|---|
| AC-053 | FR-037 | Buyer overview stats | B-1 has orders across statuses + payments | Opens `/dashboard/user`; tester recomputes from DB | 4 cards equal recomputation (Active=confirmed+dispatched; Spent=Σ paid order totals) | Cards include failed/unpaid in Spent/Active; other buyers counted | FR-041 scope |
| AC-054 | FR-036 | Buyer orders filter/scoping | B-1 & B-2 orders in assorted statuses | B-1 filters All, then each status singly | Only B-1 orders; each filter exact; badges match stored statuses incl. refund_pending visibility | B-2 orders leak; badge colour/status mismatch vs DB | BR-030 |
| AC-055 | FR-038 | Buyer payment history | B-1 attempts incl. VALID+FAILED+CANCELLED | Opens `/dashboard/user/payments` | Every attempt listed with batch/crop, amount, tranId, method, status, date — matches `payments` rows for B-1 | Missing attempt; other's payments shown | BR-010 |
| AC-056 | FR-039, FR-041 | Operator analytics | O-1 batches with VALID+FAILED payments; O-3 also selling | O-1 opens operator overview | Total/Open batches, kg sold, revenue (VALID only, O-1 scope) equal direct aggregation queries; O-3 excluded | Revenue includes FAILED; client-side sums over fetched rows (payload inspection); cross-operator leakage | BR-010, FR-041/042-rev |
| AC-057 | FR-040, FR-041 | Admin analytics + chart | Platform seed across users/operators/batches/payments | A-1 opens admin overview + chart | 4 cards (+pending-operator count) equal aggregation; chart series equals its aggregation (spot-check ≥2 points); revenue VALID-only | Pending count wrong; chart data ≠ query; FAILED in revenue | FR-041 |
| AC-058 | FR-040 | Admin monitoring tables | Seed data as AC-057 | Visits users/batches/transactions; applies role/status filters | Users: role filter exact + verification flags. Batches: read-only, status filter exact. Transactions: status filter exact + headline = Σ VALID | Editable batch affordances for admin; filter leaks; headline ≠ Σ VALID | BR-010 |
| AC-059 | FR-036, FR-024/025 | Buyer-visible cascades | B-1 order confirmed on Bt | Operator dispatches, then delivers (AC-027/028); buyer reloads orders each time | Buyer badges move confirmed→dispatched→delivered with no buyer action; (cancel variant: →cancelled/refund_pending and visibly distinct from failed) | Buyer must act to see change; refund_pending rendered as paid/failed | BR-006/012 |

## I. Gemini AI Assistant (FR-081…086)

| AC | Req ID | Feature | Preconditions (Given) | User action (When) | Expected result (Then) | Failure conditions | Validation rules |
|---|---|---|---|---|---|---|---|
| AC-060 | FR-083, FR-086 | Grounded recommendation | Open batches exist (e.g. mango/Dhaka) + none-match case prepared | Buyer asks via AI entry: *"I need 10 kg of good mango in Dhaka this month"* | Answer recommends only real open batches with DB-consistent crop/district/price/harvest/available values; links/refs resolvable | Invented batch/price; recommends sold-out/closed batch as orderable; hallucinated availability | FR-083 |
| AC-061 | FR-082, FR-083 | No-match & off-topic | No matching open batch for query Q | Asks Q; then asks off-topic question (e.g. unrelated coding help) | Honest no-match response for Q (no fabrication); off-topic declined/redirected to KrishiHaat topics per system instruction | Fabricated options; off-topic answered at length | FR-082 |
| AC-062 | FR-084, FR-101 | Loading + failure UX | AI endpoint forced to fail/quota (test env) | Sends a chat message | Loading indicator visible during request; failure yields friendly error, chat remains usable for retry | Crash/blank/stuck spinner; raw provider/stack error shown | FR-101 |
| AC-063 | FR-081, NFR-013 | Server-only AI provider | Built client bundle + browser network monitor | Uses AI feature; inspects bundle/network | Client calls only own `/api/v1/ai/chat`; zero calls to Groq AI domains; no `GROQ_API_KEY` string in bundle/env exposed to browser (provider per ADR-006) | Direct browser→Groq call; key present client-side | NFR-012/013 |

## J. Cross-Cutting, Security, Deployment & Data (FR-060…073, FR-095…101, NFR-001…023)

| AC | Req ID | Feature | Preconditions (Given) | User action (When) | Expected result (Then) | Failure conditions | Validation rules |
|---|---|---|---|---|---|---|---|
| AC-064 | FR-067, FR-068 | API prefix + access matrix smoke | Built system; tokens per role | Exercises §7 matrix endpoints incl. public batch/crop GETs; inspects base URLs | Single consistent prefix everywhere (client, docs, callbacks); public GETs 200 unauthenticated **without** leaking non-open/other-operator data; protected behave per AC-011/012 | Mixed prefixes; public list exposes dispatched/other-operator batches | OD-1 |
| AC-065 | FR-070, FR-071 | Response/error contract | API running | Triggers 401, 403, 400 (bad qty), 404 (bogus batch id), duplicate crop | Statuses per FR-071; body uses the one adopted envelope; messages human-readable; no stacks/secrets | Inconsistent shapes; 200-with-error-body; stack trace exposed | OD-2 |
| AC-066 | FR-095, FR-099, FR-100, NFR-005 | Toasts, modals, empty states | Empty-filter and destructive-flow scenarios ready | Runs search-no-match, crop delete-blocked, batch cancel flows | Toasts for outcomes; confirmation modals before delete/cancel; friendly empty states distinct from loading; zero browser `alert/confirm` in flows or codebase search | Browser dialogs; action executes pre-confirmation; blank empty area | — |
| AC-067 | NFR-004 | Loading states | Network throttled (Slow 3G profile) | Navigates Home, `/batches`, each dashboard once | Skeleton/spinner on every data route until content; no blank flash as final state | Blank page as end-state; content pops with layout collapse obscuring text | — |
| AC-068 | NFR-002, NFR-003 | Responsive + consistency | Viewports 360/768/1280 | Walks public + ≥1 page per dashboard at each width | Grid 1/2/3; hamburger + collapsible sidebar work; no h-overflow at 360; logo/headings/buttons/badges/card sizes consistent across pages (checklist) | Overflow; inconsistent logo size; dashboard unusable on mobile | — |
| AC-069 | NFR-003 | Navbar/footer completeness | Logged out + each role logged in | Inspects every public page + dashboards | Navbar: logo identical, links per role rules, avatar dropdown (name/role badge/correct dashboard/Logout), sticky + active highlight. Footer: tagline, quick links, categories, contacts, X logo (not bird), current year | Twitter-bird icon; dropdown missing role/logout; footer missing on public pages | — |
| AC-070 | NFR-012…017 | Security configuration | Prod-like env | Inspects env sets (names only), CORS preflight from foreign origin, token-bytes in storage choices | Secrets only in server env (Gemini server-only); CORS allows only prod client (+localhost dev) and blocks foreign origin; BetterAuth trustedOrigins = prod client; no plaintext passwords in DB; no secrets in repo/bundle scans | Wildcard CORS w/ credentials; secret in repo/bundle; plaintext password field | OD-2-adjacent |
| AC-071 | NFR-018…020 | Production deployment smoke | Prod client+server deployed; sandbox creds on server | Reloads every route directly; runs one full order→pay→track flow on prod; watches console/network | All routes 200 on reload; logged-in reloads stay (AC-010 prod repeat); callbacks hit prod server; zero CORS/404/504 in flows | Any reload error; callback to localhost; CORS failures | BR-052 |
| AC-072 | NFR-022 | Clean build | Fresh clone, prod env names set | Runs documented install/build/start for server (and client build) | Both build and start successfully; server health/root route responds; no missing-`dist` failure | Build emits nothing; start crashes on fresh clone | §2.2 scaffold risk |
| AC-073 | FR-064, NFR-023 | Seed + test accounts (live) | Production deployed (AC-071 done) | Audits live DB counts; logs in as Admin/verified-Operator/Buyer (+pending operator if seeded) | ≥8 crops; ≥2 verified operators; ≥10 batches incl. sold-out/dispatched/delivered; paid orders consistent; all test accounts log in | Thin/inconsistent seed (broken arithmetic/statuses); test account fails live | BR-043 |
| AC-074 | FR-060…066 | Data integrity | DB inspectable (test env) | Creates duplicate crop name + duplicate tranId probes; creates batch with bogus cropId; inspects indexes/refs | Unique indexes reject duplicates (FR-062); bogus refs rejected (FR-061); query indexes exist (FR-063); snapshot fields correct (FR-066); auth collections exist beyond the 5 without counting against FR-060 | Duplicates stored; dangling refs creatable; missing uniques | §8.1 spec |

---

**Coverage note:** AC-001…074 jointly exercise every SRS FR-001…101 and NFR-001…023 (mapping in `REQUIREMENTS-TRACEABILITY.md`); brief-mandated behaviours with no SRS-native ID (navbar/footer chrome) are verified by AC-069 against PRD FR-X-02/03. **Status: planned — execution belongs to the test-plan phase; no result is recorded here.**
