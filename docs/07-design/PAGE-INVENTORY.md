# Page Inventory — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.1 — 21 Dec 2026 · Global loading/error/404 states and SEO utility routes implemented (C45) |
| Route source | Assignment route table (24 routes) · requests/UI states per SRS/ACCEPTANCE-CRITERIA |
| Token/component sources | `DESIGN-DIRECTION.md`, `COMPONENT-PLAN.md`, `WIREFRAMES.md` (layout per page: Home §3 · Listing §4 · Details §5 · Auth §6 · Buyer §7 · Operator §8 · Admin §9) |

**Reading note:** "Data" = API source (API-SPEC endpoints). *Loading* for every route = its `loading.tsx` skeleton (§18 DESIGN-DIRECTION) unless noted; *Error* defaults: inline retry panel (§19) + toast, with page-specific errors listed.

## A. Public Pages

| # | Route — Purpose · Role | Main sections | Key components | Actions | Data requirements | Loading / error states |
|---|---|---|---|---|---|---|
| P-01 | `/` Home · Public | Hero (headline "Fresh Harvest, Straight from Farmers to Your Home", search field, CTAs, live top-batch chip), trust strip, Open Harvest Batches (6, compact farm rating), How-It-Works 4 steps, Verified farmer groups strip (real data only, hidden when empty — DESIGN-DIRECTION §8/§27 C9), Crops-in-Season extra, From Our Fields to Your Table, Buyer stories (dev mock, C18), FAQ (spec-grounded answers, honest help panel — DESIGN §8/C19), Footer | Navbar, Hero, SearchInput (hero variant → `/batches?search=`), OpenHarvestBatchesSection/OpenHarvestBatchCard, StockProgress, FarmRating, ProcessStep, CropCard, FieldsToTableSection (JourneyStage), FeaturedTestimonial, TestimonialCard, CustomerAvatar, FaqSection (FaqAccordion/FaqItem/FaqContactCTA), Footer (brand-950, C20) | Search → /batches?search=; Browse Harvests → /batches; Sell Your Harvest → /register; View Details per card | `GET /api/v1/batches?availableOnly=true&page=1&limit=6` (Q-02: open, positive stock, newest first), active crops for tiles | Six card-shaped skeletons; empty message when no eligible batches; API failure → retry panel in section, page shell stays |
| P-02 | `/about` · Public | Editorial hero; Bangladesh middleman problem (3–4, per Product Vision); harvest pre-order explanation; mission and vision; four-step buyer journey (including payment validation and Refund Pending); buyer/operator/admin roles; documented platform benefits; closing CTA | AboutHero, AboutStorySection, MissionVisionSection, AboutProcessSection (ProcessStep + About-specific steps), StakeholdersSection, BenefitsSection, ClosingCtaSection, Reveal, SectionHeading | Explore harvests → `/batches`; How it works → `#how-it-works`; Join KrishiHaat → `/register` | Static copy grounded in Product Vision, PRD, Personas, User Journeys, Order Lifecycle, and Payment Flow; existing locally licensed photography only | Static; no external data, invented counts, or fabricated company history |
| P-03 | `/batches` · Public | Header + result count, search/filter/sort bar (sticky on scroll mobile **[Rec]**), responsive grid with compact farm rating, pagination | SearchInput, FilterBar (category/district selects), SortSelect, BatchCard×9, FarmRating, Pagination, EmptyState | Search/filter/sort (URL params, reset page 1), page nav, View Details | `GET /api/v1/batches?search&category&district&sort&page&limit=9` → `{batches,total,page,totalPages}` including farm rating summaries | Grid skeletons; no-match = EmptyState+Clear; API error → retry panel |
| P-04 | `/batches/[id]` · Public (order: buyer) | Gallery, facts grid, progress, operator card, farm rating, description, latest verified reviews; purchase panel (sticky desktop) | StockProgress, OperatorCard, FarmRating, BatchReviews, OrderForm (buyer), disabled-gate notices | Pre-order Now (gating FR-027: login return / role note / reason-disabled), submit → gateway redirect; load more reviews | `GET /api/v1/batches/:id`; `GET /api/v1/reviews/batch/:id?page=&limit=`; session for gate state | Panel/review skeletons; unknown id → Not Found page; order errors inline; review error has retry |
| P-05 | `/ai-assistant` · Public-shell, feature requires login | Chat panel: intro, messages, grounded batch cards and composer | ChatPanel, ChatBubble, existing BatchCard, Composer, TypingIndicator | Send message; suggested prompts ("Mango in Dhaka this month?"); open a returned batch's details page | `POST /api/v1/ai/chat` (JWT); deterministic server-side search; structured, bounded results and persisted snapshots | Typing dots; honest no-match response; Mongo failure returns a friendly error; Groq failure on a matched search retains real cards with deterministic copy; general-answer failure has retry; saved-history load failure has inline retry; logged-out → login prompt. Full-height `(ai)` route group with site Navbar only (no Footer/BackToTop), desktop history sidebar/mobile Sheet; up to five result cards in two columns on desktop and one on mobile; availability-change note |

## B. Authentication

| # | Route — Purpose · Role | Main sections | Key components | Actions | Data | Loading / error states |
|---|---|---|---|---|---|---|
| P-06 | `/login` · Public (logged-in → dashboard) | Split-screen: shared AuthBrandPanel (~42%, hidden <lg), right form panel (max 560px) with "Back to Home" (top-left), "Welcome Back" + supporting text, email/password fields (+show toggle), "Sign In" submit, Google sign-in button, "Don't have an account? Create an account" → `/register` | FormField, RegisterInput, PasswordInput, GoogleLoginButton | Email/password or Google login | BetterAuth email/social sign-in; then token fetch | Submit spinner; generic credential toast (AC-007); OAuth error feedback; field errors |
| P-07 | `/register` · Public | Desktop split-screen: left branding panel (~42%, hidden <lg) with brand mark, "Grow Together. Trade Better.", description, three trust points, farmer-sunrise photograph; right form panel (~58%, max 560px) with "Back to Home" (top-left), "Create your account" + supporting text, form card (border, soft shadow, p-6 sm:p-8), fields: name, email, profile image (optional), password+rules hint, phone, district select, account-type radio cards (Buyer/Operator), farmName (conditional on Operator), submit; link to Login | FormField, RegisterInput, PasswordInput, DistrictSelect, AccountTypeSelector, RegisterForm | Register (buyer/operator) | BetterAuth sign-up (+additionalFields) | Inline errors per field (AC-002); duplicate-email toast (AC-004); success → dashboard |

## C. Payment Results (role: buyer)

| # | Route — Purpose · Role | Main sections | Key components | Actions | Data | Loading / error states |
|---|---|---|---|---|---|---|
| P-08 | `/payment/success` · Buyer | Check icon, "Payment Successful!" only after backend verification, facts grid (crop, kg, amount + currency, payment status, tranId, harvest date), next-step note (tracking), oversell-loss variant message | `PaymentResult` (shared) | My Orders; Back to batch | Own orders/payments by `?tranId=` (owner-scoped); with `?session_id=` polls backend `GET /payments/verify-session` every ~2s (bounded ~30s, then manual "Check payment status") so a delayed webhook never strands the page on processing | Skeleton facts; unknown/missing tranId or load failure → confirmation-unavailable panel (never fake success) |
| P-09 | `/payment/fail` · Buyer | Neutral icon, backend-driven outcome copy (failed vs still pending — never guessed), order ref if known | `PaymentResult` (shared) | Retry payment (only when order `pending ∧ unpaid`, reuses open Stripe session via `POST /orders/:id/pay` — no duplicate order); My Orders; Back to batch | tranId param → own orders/payments | Verification skeleton; missing reference → lookup guidance |
| P-10 | `/payment/cancel` · Buyer | Cancel icon, "Checkout cancelled" with actual backend order status (still pending ≠ failed/cancelled) | `PaymentResult` (shared) | Try payment again (same pending-only retry as P-09); My Orders; Back to batch | tranId param → own orders/payments | Verification skeleton; missing reference → lookup guidance |

## D. Shared Dashboard Shell

| # | Route — Purpose · Role | Main sections | Key components | Actions | Data | Loading / error states |
|---|---|---|---|---|---|---|
| P-11 | `/dashboard/*` layout · All roles | Sidebar (role menu, collapse, Back-to-Home), topbar (page title slot, avatar/name/role, logout in avatar menu) | DashboardSidebar, Topbar, AvatarDropdown, RoleBadge | Collapse toggle; navigate; logout | Session (role drives menu) | Shell skeleton; unresolved session = loading (never login-bounce, AC-010) |
| P-12 | `/dashboard/profile` · All roles | Card form: photo upload, name, phone, district, address, farmName (operators); read-only email/role display | FormField, ImageField, DistrictSelect | Save | `PATCH /api/v1/users/me`; session refresh after save (AC-015) | Save spinner + success toast; field errors inline |

## E. Buyer Dashboard (`user`)

| # | Route — Purpose · Role | Main sections | Key components | Actions | Data | Loading / error states |
|---|---|---|---|---|---|---|
| P-13 | `/dashboard/user` · Buyer | 4 stat cards (Total Orders, Active, Total Kg, Total Spent) + recent-orders preview **[Rec]** | StatCard, MiniOrderList | View all orders | `GET /api/v1/orders/my` (+payments for spent — server-computed summary preferred **[build choice]**) | Card skeletons; empty → welcome empty-state + Browse CTA |
| P-14 | `/dashboard/user/orders` · Buyer | Status filter chips (All + 6), orders table→mobile cards (image, title, farm, kg, total, harvest, both badges), review action only for delivered-and-paid unreviewed orders | StatusFilter, OrdersTable, StatusBadge, PaymentBadge, OrderReviewDialog | Filter; row → batch link; write review / show reviewed state | `GET /api/v1/orders/my?status=`; `POST /api/v1/reviews` | Row skeletons; empty per-filter state; dialog inline validation/API error and submission/success states |
| P-15 | `/dashboard/user/payments` · Buyer | Payment history table (crop/batch, amount, tranId mono, method, status badge, date) | PaymentsTable | — (read-only) | `GET /api/v1/payments/my` | Row skeletons; empty state |

## F. Operator Dashboard (`operator`)

| # | Route — Purpose · Role | Main sections | Key components | Actions | Data | Loading / error states |
|---|---|---|---|---|---|---|
| P-16 | `/dashboard/operator` · Operator | Verification banner (if unverified), 4 stat cards (batches, open, kg sold, revenue) | Banner, StatCard | Add batch (link; disabled-with-explanation when unverified) | `GET /api/v1/operator/stats` | Card skeletons; stats error → retry panel |
| P-17 | `/dashboard/operator/add-batch` · Operator (verified) | Batch form card (crop select active-only, title, description textarea, image upload, district, harvest date, totalKg, pricePerKg, minOrderKg, deliveryCharge) + read-only operator summary strip | BatchForm, ImageField, DistrictSelect | Submit; (optional AI-help slot later) | `GET /api/v1/crops`; `POST /api/v1/batches` | Unverified → blocked panel with banner text (AC-013), no form; field errors inline |
| P-18 | `/dashboard/operator/my-batches` · Operator | Batches table/cards: image, title, crop, harvest, sold/total, price, status; row actions Edit/Delete/status buttons/View Orders | BatchesTable, StatusBadge, ConfirmModal | Edit (open only), Delete (guarded), **Mark Dispatched only** here (disabled "No orders available for dispatch" when nothing sold; dispatch changes the batch only — deliveries live on P-19), Cancel Batch (modal), View Orders | `GET /api/v1/operator/batches`; mutations §6 API | Row skeletons; action errors toast + refresh row state from server |
| P-19 | `/dashboard/operator/my-batches/[id]` · Operator | Summary strip (orders, kg sold, kg left, revenue) + buyer table (buyer, phone, district/address, kg, amount, statuses, per-order delivery action) | SummaryStrip, BuyersTable | **Mark as delivered** per eligible order (only when batch `dispatched`; per-order loading, duplicate-safe); **Mark all as delivered** bulk CTA with count confirmation dialog (batch scope only) | `GET /api/v1/batches/:id/orders` (+ `batchStatus`); `PATCH /orders/:id/deliver`; `PATCH /orders/deliver-all` | Skeletons; not-owner → Forbidden panel; undispatched batch shows "Awaiting dispatch" hints |

## G. Admin Dashboard (`admin`)

| # | Route — Purpose · Role | Main sections | Key components | Actions | Data | Loading / error states |
|---|---|---|---|---|---|---|
| P-20 | `/dashboard/admin` · Admin | 4 stat cards (Users, Operators + pending sub-count, Batches, Revenue) + chart card (revenue by category) | StatCard, ChartCard (+data-table toggle) | Tabs are sidebar nav | `GET /api/v1/admin/stats`, `…/revenue-chart` | Chart skeleton; empty-chart state with zeros explained |
| P-21 | `/dashboard/admin/crops` · Admin | Crops table (image, name, category, season, status) + Add button | CropsTable, CropForm (modal/page), ConfirmModal | Add/Edit, Activate/Deactivate, Delete (guarded → toast explain) | `GET /api/v1/admin/crops`, crop mutations | Skeletons; duplicate-name inline error |
| P-22 | `/dashboard/admin/users` · Admin | Debounced name/email search, role filter, sort by name or join date, and users table (photo, name, email, role badge, district, joined, verified state) | Search input, role filter, sort select, UsersTable, RoleBadge, VerifyToggle | Search/filter/sort; Verify/Unverify (confirm) | `GET /api/v1/admin/users?search=&role=&sortBy=&sortOrder=`; verify PATCH | Skeletons; filter-aware empty state; action toasts |
| P-23 | `/dashboard/admin/batches` · Admin | Status filter + read-only batches table (operator, crop, harvest, sold/total, status) | FilterChips, BatchesTable (read-only) | Filter only | `GET /api/v1/admin/batches?status=` | Skeletons; empty per filter |
| P-24 | `/dashboard/admin/transactions` · Admin | VALID-revenue headline card + transactions table (tranId mono, buyer, operator, crop, amount, method, status, date) + status filter | StatCard, TransactionsTable | Filter | `GET /api/v1/admin/payments?status=` | Skeletons |

## H. Global Utility Pages

| # | Route — Purpose · Role | Main sections | Key components | Actions | Data | Loading / error states |
|---|---|---|---|---|---|---|
| P-25 | `not-found` (any unknown route) · Public | Farm illustration (sprout/basket/404 signpost), "Oops! This page has gone missing.", "The page you're looking for may have moved or no longer exists.", Back to Home + Explore Batches | NotFoundIllustration, Button, NavbarLogo | Home (`/`), Explore Batches (`/batches`) | — | `noindex, nofollow`; responsive cream/brand layout |
| P-26 | Forbidden (in-dashboard) · Any role | "This area belongs to {other role}s", link to own dashboard | ForbiddenPanel | Own dashboard | Session role | — |
| P-27 | Global loading · All routes | Branded cream loading screen with mark, wordmark, status label and reduced-motion-safe progress bar | `app/loading.tsx` | — | — | `role="status"`, `aria-busy`, no layout shift |
| P-28 | Route error boundary · All routes | "Something went wrong", Try Again + Back to Home; safe production logging | `app/error.tsx` (`retry()`), `app/global-error.tsx` | Retry failed segment; Home | — | Never renders raw error details |
| P-29 | `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/twitter-image`, `/apple-icon.png` · Public utility | Crawler rules, dynamic sitemap (static public routes + open batches), 1200×630 social PNG, 180px apple icon | `robots.ts`, `sitemap.ts`, `lib/seo/*` | — | Open batches API (sitemap, graceful fallback) | Sitemap cached 1h; static routes served if API unavailable |

**Global rules:** every data page has skeleton + empty + error variants above; every mutation ends in toast (+ server-refreshed state); every destructive action uses ConfirmModal; no page trusts client-computed money/permissions (display totals only).
