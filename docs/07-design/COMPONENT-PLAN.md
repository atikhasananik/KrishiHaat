# Component Plan — KrishiHaat

| Field | Value |
|---|---|
| Version | 1.1 — 21 Dec 2026 · Added `ThemeProvider` + `ThemeToggle` (Light/Dark/System theming; DESIGN-DIRECTION v1.25/C47). 1.0 — 17 Dec 2026 · **Plan only — no components implemented by this task** |
| Tokens | DESIGN-DIRECTION.md (colours §2 + v1.25 semantic dark tokens, type §3, spacing §4, breakpoints §6); page layouts in `WIREFRAMES.md` |
| Stack note | Server Components by default; Client Components only where marked. Icons: one consistent stroke set (leaf, calendar, pin, scale/kg, shield-check, wallet, truck, alert, check, x, chevrons), 20px grid. **[Recommendation]** settle the icon package at build (e.g. lucide) and verify availability then; do not hand-draw a second style. |

## 1. Layout Components

| Component | Type | Props / states | Used on | Responsive / a11y |
|---|---|---|---|---|
| `Navbar` (+ `DesktopNavigation`, `MobileNavigation`, `NavbarActions`, `NavbarLogo`, `UserMenu`, `ThemeToggle`, `nav-links.ts`) | Client (dropdown, drawer state) | `user?` (name, image, role) | All public pages | Sticky; hamburger <md; active-link underline; skip-link target `#main`; theme toggle beside auth actions (bg-background) |
| `ThemeProvider` | Client | children | Root layout (once) | `next-themes` Light/Dark/System provider: default System, `storageKey="krishihaat-theme"`, `.dark` class on `<html>`, live OS following, persisted across reload/navigation, no flash/hydration mismatch, transitions disabled on change |
| `ThemeToggle` | Client | className? | Public Navbar, DashboardHeader | Accessible Trigger (44px) + DropdownMenuRadioGroup with Light (Sun) / Dark (Moon) / System (Monitor); `aria-label="Theme: {mode}. Change color theme"`, `aria-checked` radio state, Enter/Escape/arrows, mounted guard avoids hydration mismatch; trigger reflects active icon |
| `AvatarDropdown` (+ `UserMenu`, `AuthNav` session bridge) | Client | user? (name, email, image, role), onLogout | Navbar, Topbar | `aria-haspopup=menu`, Esc close, focus return; role badge inside; avatar+truncated-name trigger; initials fallback; real Better Auth session data only |
| `Footer` (+ `FooterBrand`, `FooterNavigation`, `FooterSocialLinks`, `footer-links.ts`, `social-links.ts`, `SocialIcons`; `NavbarLogo tone="onDark"`) | Server | `FOOTER_COLUMNS` (homepage anchors real today + PAGE-INVENTORY planned routes); `SOCIAL_LINKS` (placeholder hrefs until real URLs — C21) | All pages (root layout) | brand-950, brand column wider; 2-col tablet, stacked mobile; semantic footer/nav lists, 44px targets; current brand SVGs (lucide has none); contact/newsletter deferred until real (C20) |
| `BackToTopButton` | Client (scroll listener, motion fade) | — (appears >600px scroll) | All pages (root layout, beside Footer) | Floating leaf circular button; smooth scroll, instant under reduced motion (§22) |
| `AuthBrandPanel` | Server | eyebrow?, heading, description, points, imageSrc?, imageAlt? | P-06, P-07 | Shared left branding panel (~42%, hidden <lg); farmer-sunrise photograph with subtle Deep Forest Green overlay |
| `AuthSplitLayout` | Server | left, right | P-06, P-07 | Shared shell: container max-w-7xl, grid lg:grid-cols-2 lg:gap-16, "Back to Home" link at top-left of form column |
| `DashboardSidebar` | Client | role, collapsed, onToggle | P-11 shell | Off-canvas <lg w/ scrim; icon rail collapsed; `aria-current=page` |
| `Topbar` (`DashboardHeader`) | Client/Server mix | title, user, role, onSignOut | Dashboards | Sticky 64px; avatar menu same component as Navbar; includes `ThemeToggle` before UserMenu; bg-card |
| `HeroSection` (+ `HeroBackgroundSlider`, `HeroForegroundImage`, `HeroContent`, `HeroSliderControls`, `slides.ts`) | Client (slider state/interval; copy rotates per slide per C14, search/CTAs static) | slides config (single source incl. kicker/heading/subtext) | Home (P-01) | v1.4 slider per DESIGN §8/§22 C13/C14: one active-index drives bg+fg+text, 6s autoplay pauses on hover/focus/toggle, reduced-motion disables autoplay+crossfade; controls keyboard-operable with labelled buttons |
| `HowItWorksSection` (+ `ProcessStep`, `steps.ts` data) | Client (`whileInView` reveals) | Home steps array; `ProcessStep` reused with About-specific copy from `about-process-steps.ts` | Home (P-01), About (P-02) | Sand band, connected journey: desktop dashed connector behind icons / mobile vertical timeline; semantic `<ol>`, icons aria-hidden, reduced-motion safe; homepage copy stays unchanged |
| About page sections (`AboutHero`, `AboutStorySection`, `MissionVisionSection`, `AboutProcessSection`, `StakeholdersSection`, `BenefitsSection`, `ClosingCtaSection`) + `SectionHeading`, `Reveal`, `about-process-steps.ts` | Sections server-rendered; `Reveal` and connected process use Motion client components | Static project-grounded copy; About-specific four-step data reuses `ProcessStep` | About (P-02) | Editorial photo-led hero, documented middleman problem, mission/vision, mobile-aware process timeline, stakeholder cards, unboxed benefit list, closing CTAs; verified local photography; reduced-motion-aware reveals; no fabricated metrics |
| `CropsInSeasonSection` (+ `CropCard`) | Section server; cards client (`whileInView`) | `SeasonalCrop[]` from `GET /api/v1/crops` | Home (P-01) | Cream band, 4/3/2 grid (`grid-cols-2 md:grid-cols-3 lg:grid-cols-4`), compact linked cards matching the buyer dashboard "In season now" card: whole card is a `Link` → `/batches?category=…`, `h-24 sm:h-28` photo, name + `category · season` meta, hover border/image zoom, focus ring (C46) |
| `FieldsToTableSection` (+ `JourneyStage`, `stages.ts` data) | Client (`whileInView` reveals) | stages array (existing project photography only) | Home (P-01) | Deep Forest editorial band; desktop dashed connectors in grid gaps, mobile vertical segments; image zoom hover (motion-safe) |
| `BuyerTestimonialsSection` (+ `FeaturedTestimonial`, `TestimonialCard`, `CustomerAvatar`, `mock-testimonials.ts`) | Client (reveals) | `BuyerTestimonial[]` (dev mock until API — C18; empty ⇒ empty state) | Home (P-01) | Editorial featured+supporting layout on cream; stars only when rating data exists; initials avatars |
| `FaqSection` (+ `FaqAccordion`, `FaqItem`, `FaqContactCTA`, `faqs.ts` data) and `ui/accordion` wrapper | Section server; accordion client (reveals) | `Faq[]` centralized typed array (spec-grounded copy only — C19) | Home (P-01) | White band, two-column: sticky intro + farmer photo + honest help panel left, flat hairline single-open accordion right (leaf `01–10` visual-only); Base UI keyboard/aria support, 200ms panel transition, reduced-motion instant; help panel links only to `/batches` and footer contact details — no invented channel |

## 2. Marketplace Components

| Component | Type | Props / states | Used on | Notes |
|---|---|---|---|---|
| `BatchCard` | Server (hover anim via client wrapper **[Rec]**) | Public card fields and optional farm rating | P-01,P-03,P-04,P-05 | Equal height (flex + mt-auto); image 4/3; Sold-Out chip overlay; clamp title 2 lines; kg caption from StockProgress; compact FarmRating row; whole-card-as-link **forbidden** (explicit button); AI uses a bounded responsive grid of the same card with current-details link |
| `OpenHarvestBatchCard` | Server with a small client image fallback | `batch` including rating summary | P-01 | Six newest open batches with stock, fetched through public catalog API; shadcn Card/Badge/Button, equal-height responsive grid, compact FarmRating, image fallback, explicit details action |
| `StockProgress` | Server | `availableKg,totalKg` | BatchCard, P-04 | `role=progressbar` aria-valuenow/min/max + visible caption "X of Y kg left"; brand-700 fill on sand track; width transition 400ms (reduced-motion: instant) |
| `OperatorCard` | Server | farmName, operatorName, district, verified | P-04 | Shield-check "Verified operator" chip only when true (never decorative) |
| `FarmRating` | Server | `averageRating`, `totalReviews`, compact/display variant | P-01,P-03,P-04 | Green star and numeric average/count; zero reviews reads “No reviews yet”; fixed-height row to avoid card layout shift |
| `BatchReviews` | Client | `batchId`, paginated review API | P-04 | Newest verified-purchase reviews; minimized buyer name, date, rating and comment; loading/error/empty states and bounded load-more |
| `StatusBadge` / `PaymentBadge` | Server | `status` enum | Cards, tables, tracking | ONE colour map (DESIGN §2) + text label always; refund_pending plum distinct from failed red |
| `RoleBadge` | Server | role | Dropdowns, admin users | user=muted, operator=brand tint, admin=sand/amber-dark text |

## 3. Discovery Components

| Component | Type | Props / states | Used on | Notes |
|---|---|---|---|---|
| `SearchInput` | Client | value, onSubmit(field), debounce 300ms **[Rec]** | P-03; P-01 hero variant (v1.1) | URL-synced (`search`); clear button; label sr-only + placeholder; hero variant submits to `/batches?search=` |
| `FilterBar` | Client | category, district, onChange | P-03 | Native selects (reliable mobile); reset-to-page-1 handled by parent router push |
| `SortSelect` | Client | value `price-asc\|price-desc\|harvest-asc` | P-03 | Native select, labelled |
| `Pagination` | Client | page,totalPages,onPage | P-03 | Prev/Next + numbered (windowed with ellipses >7 pages **[Rec]**); `aria-current=page`; disabled end states |
| `ResultCount` | Server | total | P-03 header | "Showing 1–9 of 23 harvests" |

## 4. Forms & Inputs

| Component | Type | Props / states | Used on | Notes |
|---|---|---|---|---|
| `FormField` | Client wrapper | label, error, hint, required, children | All forms | Associates label↔input, `aria-describedby` error/hint, error `role=alert` on submit |
| `RegisterInput` | Client | standard input props | Register | Labelled text input; error/helper under field |
| `PasswordInput` | Client | value | Register | Password input + show/hide toggle (Eye/EyeOff); rules hint under field |
| `TextInput / NumberInput / Textarea` | Client | standard + `inputMode` | Auth, order, batch, crop | 44px; number variant tabular; kg/money `inputMode=numeric` |
| `DistrictSelect` | Client | value, onChange | Register, order, batch, profile | Native select, 64 options (lib/districts.ts) |
| `CropSelect` | Server-fetched options, Client control | crops(active) | BatchForm | Inactive crops absent (AC-019) |
| `DateField` | Client | value, min | BatchForm | Native date input; server re-validates future |
| `ImageField` | Client | value(url), onChange | BatchForm, CropForm, Profile | Upload → preview + URL text fallback; remove button; alt = field purpose |
| `AccountTypeSelector` | Client | value, onChange | Register | Radio cards (Buyer/Operator); farmName reveals (animated height, reduced-motion safe) |
| `PasswordInput` | Client | value | Login/Register | Password input + show/hide toggle (Eye/EyeOff); rules hint list under register |
| `RegisterForm` | Client | values, onSubmit | P-07 | Form composition: RegisterInput, PasswordInput, DistrictSelect, AccountTypeSelector, conditional Farm Name, optional Profile Image file input |
| `LoginForm` | Client | values, onSubmit | P-06 | Email/password submit plus Google sign-in button and OAuth error feedback |
| `OrderForm` | Client | batch, user{name,email} | P-04 purchase panel | Read-only identity rows; qty input; **live total box** (qty×price+delivery, tabular); submit pending state; server errors mapped to fields |
| `OrderReviewDialog` | Client | delivered, paid, unreviewed order; `onSuccess` | P-14 | Keyboard-operable 1–5 star choice, labelled 10–500 character review field, inline API errors, pending state, success feedback; only offered for eligible orders |
| `BatchForm` | Client | initial? (edit), crops | P-17, P-18 edit | Shared create/edit; sold-kg guard hint when editing |
| `CropForm` | Client (modal or page) | initial? | P-21 | Category select (6), active switch |

## 5. Data Display Components

| Component | Type | Props / states | Used on | Notes |
|---|---|---|---|---|
| `StatCard` | Server | label, value, sub?, icon | P-13/16/20, tx headline | Tabular value 28px; skeleton variant |
| `ChartCard` | Client (Recharts) | title, series, variant category\|monthly | P-20 | Brand/harvest series colours, labelled axes, tooltip = table values; **"View data" toggle → accessible table** |
| `DataTable` (base) | Server markup, client sorting not required | caption, columns | P-14/15/18/19/21–24 | Desktop table / mobile card-transform per page spec; scope headers; caption |
| `ConfirmModal` | Client | title, body, confirmLabel, tone(danger\|primary), onConfirm | Delete, cancel-batch, verify | Focus trap + return, Esc=cancel, overlay click=cancel **[Rec: disable overlay-close for cancel-batch]** |
| `Banner` (unverified operator) | Server | message | P-16 (+P-17 blocked variant) | Amber-50, icon+text, role=note |
| `SummaryStrip` | Server | items[] | P-19 | 4-up facts row, wraps mobile |
| `Skeleton*` variants | Server | — | `loading.tsx` per route | Mirror final geometry; `aria-busy` wrappers |
| `EmptyState` | Server | icon, title, body, action? | Lists everywhere | §17 DESIGN; never error-red |
| `ErrorPanel` | Client (retry) | message, onRetry | Section failures | §19 DESIGN |
| `NotFoundPanel` / `ForbiddenPanel` | Server | — | P-25/P-26 | Line-art + single CTA |
| `NotFoundIllustration` | Client (`motion/react`) | className | `app/not-found.tsx` | Farm-themed SVG (sprout, basket, 404 signpost, floating leaves); float animation disabled under reduced-motion |
| Global `loading.tsx` | Server | — | All routes (P-27) | Cream branded status screen, `role=status`, `motion-safe` pulse only |
| Route `error.tsx` / `global-error.tsx` | Client | error, retry | All routes (P-28) | “Something went wrong”, Try Again (`retry()`), Back to Home; production logs only safe identifiers; global fallback is inline-styled with own `<html>/<body>` |
| `buildPageMetadata` / `renderSocialImage` | Server | page title/description/path/noIndex | All indexable pages, OG/Twitter routes (P-29) | Canonical/OG/Twitter/robots per page; 1200×630 PNG generated from vendored fonts + hero/mark assets |

## 6. Feedback & AI Components

| Component | Type | Props / states | Used on | Notes |
|---|---|---|---|---|
| `Toaster` (sonner mount) | Client | position/config per DESIGN §20 | Root layout | success/error/danger accent icons; no duplicate toasts per action |
| `ChatPanel` | Client | messages[], onSend, state idle\|loading\|error | P-05 | Auto-scroll **[Rec: only if near bottom]**, composer 44px+, char hint. On `/ai-assistant`; Groq-backed via login-only `POST /api/v1/ai/chat`; server searches matching live open batches, returns structured results, and persists result snapshots with history (ADR-006/007); search/empty/provider states remain distinct, history and chat failures have retry paths; route-only access |
| `ChatBubble` | Client | role user\|assistant\|error, text, batches? | P-05 | Assistant text stays left, user message right; error variant has inline retry. `KrishiAiMessageBubble` renders up to five existing `BatchCard`s beneath a grounded assistant reply, with a responsive 2/1-column layout and a note that availability can change |
| `TypingIndicator` | Client | — | P-05 | Three-dot pulse (static under reduced-motion), `aria-label="Assistant is thinking"`. Shipped as `KrishiAiTypingIndicator` |
| `SuggestionChips` | Client | prompts[] | P-05 empty state | 3 grounded starter prompts (DB-backed topics). Shipped as welcome cards + contextual chips (`suggestions.ts`); topics are guidance-only until the backend grounds replies in live data |

## 7. Component → Page Trace (condensed)

Navbar/Footer→P-01…05 · About sections/SectionHeading/Reveal→P-02 · BatchCard/StockProgress/FarmRating→P-01,P-03,P-04 · BatchReviews→P-04 · OrderForm→P-04 · OrderReviewDialog→P-14 · DistrictSelect→P-04,P-07,P-12,P-17 · ConfirmModal→P-18,P-21,P-22 · StatCard→P-13,P-16,P-20,P-24 · ChartCard→P-20 · DataTable family→P-14,P-15,P-18,P-19,P-21,P-22,P-23,P-24 · Chat*→P-05 · Skeleton/Empty/Error→all data pages · NotFoundIllustration→P-25 · global loading/error→all routes.

## 8. Build Order **[Recommendation]**

1. Tokens/global CSS + layout shell (Navbar/Footer/Sidebar/Topbar) → 2. BatchCard/StockProgress/badges (signature) → 3. Public pages (Home, Batches, Details) → 4. Auth + guards → 5. Forms (Order/Batch/Crop/Profile) → 6. Dashboards/tables/chart → 7. AI page + modals/toasts polish → 8. A11y pass (labels, focus, contrast check, reduced-motion) against DESIGN §21.
