# Design Direction — KrishiHaat Visual Identity

| Field | Value |
|---|---|
| Version | 1.18 — 18 Dec 2026 · Dashboard shell implemented (role-aware sidebar/header from the Better Auth session, shadcn Sidebar/Sheet, profile page, admin crops/users/harvests, operator harvests, real stat ledger). (1.17 Navbar account menu uses real Better Auth session data (avatar + truncated name trigger; dropdown with avatar, name, email, role, role-based Dashboard, Sign out; profile link deferred until the route exists; register C24). (1.16 Better Auth wired into the UI, C23.) (1.15 Login page (P-06) added on the shared auth split-shell.) (1.14 Registration page refined to a desktop split-screen (branding panel ~42%, form panel max 560px, Back to Home CTA); route groups split ((public) with Navbar/Footer, (auth) without.) (1.13 Registration page, optional Profile Image; Google omitted until configured.) (1.12 Footer social row (current X/Facebook/Instagram/LinkedIn/YouTube SVGs, placeholder hrefs in one config — C21) + floating back-to-top button. (1.11 Site footer shipped, C20.) (1.10 FAQ section, C19.) (1.9 Buyer Testimonials section on clearly-marked dev-only mock data, C18.) (1.8 Fields storytelling, C17.) (1.7 Crops in Season on temporary mock data, C16.) (1.6 hero heading reduced/shortened, C15.) (1.5 per-slide hero copy + cream/leaf text colours (§8/§22, register C14).) (1.4 hero supersession: full-bleed synchronized image slider replaces the cream side-photo hero (§8/§22, register C13).) (1.3 typography: **Sora + DM Sans** replace Fraunces + Inter (§3, register C12).) (1.2 adds §28 reference-inspiration map; 1.1 incorporated the owner-supplied palette/headline direction + a `frontend-design` skill review.) Superseded values/copy are listed in §27 — read it before quoting old hexes, fonts, or the old hero headline from git history |
| Inputs | Assignment UI rules; PRODUCT-VISION; PERSONAS; USER-JOURNEYS; COMPETITOR-RESEARCH §5–6 (patterns, never copied execution); owner design direction (v1.1 palette/headline, v1.3 typography); `frontend-design` skill (distinctiveness, restraint, writing — see §27 C5/C6/C11/C12) |
| Current scaffold note | `src/app/globals.css` now carries the KrishiHaat token mapping (shadcn semantics → §2 palette) and `layout.tsx` loads Sora + DM Sans (§3) — token names here remain the contract. |

## 1. Brand Identity

- **Name/wordmark:** *KrishiHaat* — one word, camel-cased ("Krishi" + "Haat" = farm market), set in Sora Bold (see §3), never letterspaced or outlined. Navbar wordmark stays identical size/style on every page (assignment rule).
- **Mark:** a simple **leaf-in-basket / sprout** glyph drawn in one colour (brand-900 on cream; cream on brand-900 in footer). Original geometric mark — no competitor logo language, no stock illustration style.
- **Voice in UI copy:** plain, concrete, farmer-forward: quantities in kg, dates spelled out ("Harvests 10 June"), farm/district named, money shown as exact BDT totals. No hype adjectives in transactional surfaces.
- **Identity in one line:** *a calm, ledger-honest farm market* — cream paper background, deep leaf green ink, one harvest-amber accent used sparingly, generous whitespace, photography-forward cards. **Explicitly not:** gradient heroes, glassmorphism, neon, dense promo grids, or stock "AI farm" illustration.
- **Synthesis (v1.1):** premium farm-to-table marketplace on the surface, modern SaaS dashboard structure underneath, natural agricultural branding on top. Public pages carry the photography and warmth; dashboards use the same tokens quieter (white cards, no hero imagery beyond crop thumbnails).
- **What the identity must communicate → design consequence:**

  | Quality | Consequence in the interface |
  |---|---|
  | Freshness / natural agriculture | Real harvest photography (§24), crop + district + harvest date named on every card, warm-cream ground, leaf-in-basket mark |
  | Trust between farmer and buyer | "Verified" labelling only when true (COMPONENT-PLAN `OperatorCard`), exact kg/BDT/date facts, honest refund-pending copy — never invented testimonials, ratings, or badges |
  | Transparency / reliability | Progress bars and hero chip fed by live batch data, prices/totals mirrored exactly from server values, status always text-labelled (§2 badge map) |
  | Modern, premium e-commerce feel | Generous whitespace, one token system (§2/§4/§23), photography-forward cards, disciplined radius/shadow — premium comes from restraint, not decoration |
  | Simplicity / ease of use | One primary action per view, plain concrete copy, sentence-case labels and actions (§3) |

- **Also explicitly not (v1.1, per `frontend-design` skill):** the generic generated-page kit — a uniform rounded-card + identical soft-shadow treatment on everything, tracked-out all-caps eyebrows over every heading, `→`-suffixed buttons, single-word italic/coloured headline accents, or scattered fade-and-rise animations on every section. Where the brief pins a look (cream ground, green palette, geometric-sans display) it is followed deliberately — see §27 C5/C12.

## 2. Colour Palette (design tokens)

Four anchor colours (v1.1 owner direction) lead the system; the supporting tokens below them are retained v1.0 decisions, adjusted only where an anchor supersedes them (§27 C1–C4). Tailwind v4 `@theme` tokens (implement in `globals.css` at build):

| Anchor | Hex | Primary use |
|---|---|---|
| Deep Forest Green | `#174D35` | Headings, logo mark, primary buttons (white text), navigation accents |
| Fresh Leaf Green | `#76A94C` | Secondary-button highlights, badges, positive indicators, progress-adjacent accents — **never text-bearing on cream/white** (see contrast table) |
| Warm Cream | `#F7F5EC` | Main page background, subtle section backgrounds |
| White | `#FFFFFF` | Cards, forms, dashboards, content surfaces |

| Token | Hex | Role |
|---|---|---|
| `brand-950` | `#0B2E1F` | Footer background; primary-button hover/active (darker shift from forest) |
| `brand-900` | `#174D35` | = Deep Forest anchor. Headings, logo mark, primary-button background |
| `brand-700` | `#1B7A43` | Links, focus rings, progress fill, positive icon accents (no longer the primary-button background — §27 C1) |
| `leaf` | `#76A94C` | = Fresh Leaf anchor. Badges/highlights/positive indicators; solid secondary buttons **with ink text only** (§23) |
| `brand-100` | `#E4F0E6` | Leaf-green tint: icon chips, selected nav pill, success badge bg, secondary-button tint form |
| `cream` | `#F7F5EC` | = Warm Cream anchor. Page background (public **and** dashboard content) |
| `surface` | `#FFFFFF` | = White anchor. Cards, tables, modals |
| `sand` | `#F3ECDC` | Alt section bands, skeleton base |
| `harvest` | `#D98E04` | **Tertiary accent only**: chart series 2, unverified-operator banner accent. Never text on cream (2.46:1) — retained for status/chart distinction, subordinate to the anchors (§27 C4) |
| `ink` | `#1E2A23` | Body text |
| `muted` | `#5C6E62` | Secondary text (≥4.5:1 on cream/white at 14px+) |
| `line` | `#DDE6DC` | Borders/dividers |
| `danger-700` | `#B3261E` | Destructive actions, failed/error text |
| `danger-50` | `#FDECEA` | Error tint backgrounds |

**Accessible combinations (ratios computed from the hexes above; WCAG 2.2 AA floors: text ≥4.5:1, large text ≥3:1, non-text indicators ≥3:1):**

| Pair | Ratio | Verdict |
|---|---|---|
| White on Deep Forest `#174D35` (primary buttons) | 9.77:1 | AAA — default primary form |
| Deep Forest on Warm Cream / White (headings, links-emphasis) | 8.95:1 / 9.77:1 | AAA |
| Ink `#1E2A23` on Warm Cream (body text) | 13.63:1 | AAA |
| Muted `#5C6E62` on Warm Cream / White (secondary text ≥14px) | 4.98:1 / 5.44:1 | AA |
| `brand-700` on Warm Cream / White (links, focus ring) | 4.92:1 / 5.37:1 | AA |
| **Ink `#1E2A23` on Fresh Leaf `#76A94C`** (solid secondary buttons/badges) | **5.35:1** | AA — the *only* text-on-leaf form |
| White on Fresh Leaf | 2.78:1 | ✗ never |
| Fresh Leaf text on Cream / White | 2.55:1 / 2.78:1 | ✗ never (icons/decorative fills only, always beside a text label) |
| Harvest `#D98E04` on Cream | 2.46:1 | ✗ never text; fills/graphics only |

**Using the anchors without mechanics:** cream is the ground, white carries content, forest is spent on headings and the one primary action — if everything is forest, nothing is. Leaf green is a highlight colour (low visual weight: a badge, a progress fill, an icon, a chart series), not a second background. Body text, borders, and dividers stay neutral (`ink`/`muted`/`line`); order/payment/fulfilment states keep their semantic colours below — leaf green never replaces a status colour merely because it is also green.

**Status badge colours (one map everywhere — dashboards + tracking):**

| State | Token combo | Also carries (not colour-alone, §13) |
|---|---|---|
| open / confirmed / paid / delivered / VALID | brand-100 bg + brand-900 text | label text |
| pending / unpaid | sand bg + `#7A5A00` text | label |
| dispatched | soft blue `#E3ECFA` + `#1D4E89` | label |
| cancelled / failed / FAILED / CANCELLED | danger-50 + danger-700 | label |
| refund_pending | plum tint `#F0E5FA` + `#5B21B6` | label (distinct from failed!) |
| Sold Out (derived) | ink bg + cream text chip on image | text "Sold Out" |

**Dark mode:** not in initial scope (assignment-optional). Tokens are semantic (`surface`, `ink`) so a future dark theme remaps values only.

## 3. Typography

**Families (v1.3 owner direction, supersedes C5 — see §27 C12):** **Sora** for brand/headings, **DM Sans** for body/UI, both via `next/font/google` in `layout.tsx` with CSS variables `--font-display` (Sora) and `--font-sans` (DM Sans) wired into the Tailwind theme (`font-display` / `font-sans` / `font-heading` utilities). Only the weights in the mapping table are loaded.

| UI element | Family | Weight |
|---|---|---|
| Brand logo text | Sora | 700 |
| Hero headings (display) | Sora | 600–700 |
| Page headings (H1) | Sora | 600 |
| Section headings (H2) | Sora | 600 |
| Standalone H3 headings | Sora | 600 |
| Card headings (e.g. BatchCard title) | DM Sans | 600 |
| Body text | DM Sans | 400 |
| Body emphasis | DM Sans | 500–600 |
| Small text | DM Sans | 400–500 |
| Navigation | DM Sans | 500 |
| Buttons | DM Sans | 600 |
| Form labels | DM Sans | 500 |
| Product pricing / money | DM Sans | 600, `tabular-nums` where the family provides it |

**Type scale (desktop → mobile):** Display hero `40/48 → 32/40` · H1 page `32/40 → 26/34` · H2 section `24/32` · H3 `18/26` · Body `16/26` · Small `14/21` · Caption `12/16`. Heading letter-spacing −0.01em (via utilities on heading components); body letter-spacing 0. Headings keep **one** style system-wide (assignment consistency rule); paragraph measure ≤ 68ch on prose pages. Bangla shaping is out of scope unless the optional BN toggle is built — then add a Bangla-capable family decision at that time. **Hero display exception (v1.4, C13; reduced v1.6, C15):** the homepage H1 alone uses `clamp(2.375rem, 3.4vw+1rem, 4.25rem)` (≈60px @1280, lh 1.05, tracking −0.02em, Sora 700) — page H1s elsewhere keep the scale above.

**Application rule:** utility-based — page/hero/section headings carry `font-display` (Sora) explicitly per component spec; there is **no** global `h1–h3` element rule, and card titles deliberately override to DM Sans 600. Dialog/menu titles stay DM Sans.

**Type treatment rules (v1.1, `frontend-design` skill):** the Sora-vs-DM Sans contrast (geometric display against humanist body) carries the personality — do not add a third voice. Labels, kickers, and actions are sentence case; tracked-out all-caps is reserved for true micro-labels (table headers, badge text) and never repeated over every heading. Headlines are set straight: no single word switched to italic/colour for emphasis. UI copy follows the skill's writing rules — plain verbs, active voice, the action named exactly ("Place pre-order", not "Submit"), identical label through the flow (button → toast → tracking page); errors say what happened and how to fix it, without apology or vagueness.

## 4. Spacing System

4px base scale: `4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96` (Tailwind numbers ≈ these). Rules:
- Page sections: `py-16` mobile → `py-24` desktop.
- Card padding: 20–24px; card internal gaps 12–16px.
- Form field gap 16px; label-to-input 6px; error text directly under input.
- Grid gaps: batches `gap-6` (24px) all breakpoints.
- No arbitrary one-off pixel values outside this scale without a token comment.

## 5. Containers

| Context | Max width | Gutters |
|---|---|---|
| Public pages | 1280px (`max-w-7xl`) | 16px mobile → 24px ≥md → 32px ≥xl |
| Prose (About, How-it-works text) | 720px centred | as above |
| Auth forms (register, refined per owner direction) | Split-screen within a 1280px container (16px mobile → 24px ≥md → 32px ≥xl); branding panel ~42%, form panel max 560px | as above |
| Dashboards | **Full width** minus sidebar; inner padding 24–32px | stats grid `auto-fit minmax(220px,1fr)` |

Sidebar: 264px expanded / 76px icon rail collapsed / off-canvas under `lg` (1024) with scrim. Topbar height 64px sticky.

## 6. Responsive Breakpoints

Tailwind v4 defaults **[confirm at build]**: `sm 640 · md 768 · lg 1024 · xl 1280`. Mandated behaviours (assignment): batch grid **1 col <768 → 2 cols md → 3 cols ≥lg**; navbar hamburger <md (768) (links move to drawer; avatar menu stays reachable); dashboard sidebar off-canvas <lg; tables → card lists <md (per-page spec in PAGE-INVENTORY); hero stacks text-over-image <lg. Touch targets ≥44px height everywhere interactive.

## 7. Navigation

- **Navbar (public + dashboard topbar share brand block):** sticky, cream/95 blur-free solid (no glass), bottom hairline `line`. Left: mark + wordmark (link `/`). Centre/left links: Home, Harvest Batches, AI Assistant, About — active link = brand-700 text + 2px underline offset (not colour alone). Right: logged-out → *Login* (ghost) + *Register* (primary); logged-in → avatar + truncated-name pill opening dropdown (large avatar, full name, email, role badge, role-based Dashboard, Sign out), `aria-haspopup/menu`, Esc/outside-click close, focus trap-lite (return focus to trigger); Profile link deferred until `/dashboard/profile` exists. Mobile: hamburger → drawer with same links + auth actions (account block shows avatar, name, email, role badge).
- **Footer:** brand-950 background, cream text: logo+tagline, Quick Links, Crop categories (anchor to `/batches?category=…`), Contact (email/phone/address), socials with **X logo** (assignment), bottom row © year + "KrishiHaat — farm to home, pre-ordered". Sticky-footer layout via flex column min-h-screen. **Built state (v1.11/v1.12, C20/C21):** logo (onDark variant) + description, Explore/For Farmers/Support link columns, the © + tagline bottom row, and a social row (current X/Facebook/Instagram/LinkedIn/YouTube SVGs) ship site-wide from the root layout, plus a floating back-to-top button; social hrefs are centralized placeholders until real profile URLs exist (C21); crop categories and Contact values remain deferred until real data exists.
- **Dashboard sidebar:** sections grouped *Overview / Manage / Account* per role (PAGE-INVENTORY); active item = brand-100 pill + brand-900 label; collapse toggle persists per-session; footer of sidebar: *Back to Home*.

## 8. Homepage Layout (composition)

1. **Hero (v1.4 full-bleed slider, §27 C13 — supersedes the cream side-photo hero):** full-width section; synchronized background + foreground image stacks driven by one slide config (`components/home/hero/slides.ts`, 3 slides); left readability scrim (`brand-950/75 → /10`, functional only). Content: per-slide kicker + Sora H1 at the §3 hero clamp + subtext rotating with each slide (slide 1 heading *"Fresh harvest, straight from farmers"*, shortened v1.6 — §27 C7/C14/C15), **search field** (labelled, submits to `/batches?search=` — navigation only, §27 C8), CTAs [Browse Harvests] [Sell Your Harvest]; no eyebrow, no arrow suffixes (§27 C6). Foreground: framed photograph (`rounded-2xl`, ring) changing in sync with the background. Controls: prev/next, clickable progress segments, `01 / 03` counter, pause toggle (§22 exception). The live-data chip from the v1.1 hero returns only when it can show real batch data; trust strip likewise deferred to the homepage build.
2. **Open Harvest Batches:** section header (H2 + "View all" link), 6-card grid (COMPONENT-PLAN BatchCard with harvest-progress signature).
3. **How KrishiHaat Works:** sand band; centred intro (leaf kicker "How it works", Sora H2 *"From Farm to Your Home, Made Simple."*); connected 4-step journey — desktop horizontal dashed path behind icon circles, mobile vertical timeline in the icon rail; lucide Sprout/Scale/ShieldCheck/Truck set; steps data in `steps.ts`. Numbering retained (content really is a sequence); step 4 keeps the honest line ("If a harvest fails, paid orders show Refund Pending.").
4. **Verified farmer groups (v1.1):** real-data strip — count/coverage of verified operators, or named verified farms linked to their batches/districts — rendered only from live API data and hidden entirely when it would be empty. No invented testimonials, portraits, or ratings (§27 C9).
5. **Extra section (original):** "Crops in Season" — hybrid crop cards (photo, category, harvest period, from-price, pre-order/coming-soon badge, action → `/batches?category=…`). **Mock phase (v1.7, C16):** no API exists yet, so cards render clearly-marked TEMPORARY MOCK data from `mock-crops.ts` (farmer/district/count fields omitted until the API supplies real values; swap via the `crops` prop). When the API lands this becomes live-data tiles with real counts. No testimonials with invented quotes.
6. **Storytelling section:** "From Our Fields to Your Table" — farm-side photo journey (Growing → Harvest → Preparation → Delivered, existing project photography only) on a Deep Forest band after Crops in Season; the buyer process remains How It Works (item 3) with no duplicated copy. Second original extra section by owner direction (§27 C17).
7. **Buyer Testimonials:** "Trusted by People Who Value Freshness" — editorial featured quote + two supporting cards on Warm Cream; initials avatars; stars render only when real rating data exists. **Mock phase (v1.9, C18):** development-only mock in `mock-testimonials.ts` (no ratings set); pass `testimonials={[]}` for the polished empty state instead. Replace with real consented stories via the `testimonials` prop when the reviews API exists.
8. **FAQ:** "Got Questions? We've Got Answers." — two-column layout on white: sticky left column (sentence-case leaf kicker "Need a little help?", Sora H2, description, farmer photo card, honest help panel) and right column flat single-open accordion (leaf `01–10` numbers visual-only, hairline rows, chevron rotates, first item open; Base UI keyboard/aria, 200ms panel height transition, instant under reduced motion). Answers grounded in the implemented spec only (SSLCommerz at checkout, no COD, no buyer self-cancel of paid orders, harvest failure ⇒ Refund Pending, dashboard status is the source of truth, no buyer↔farmer messaging); content in typed `faqs.ts`. The help panel invents no channel: it states messaging isn't available, points to the buyer dashboard for order updates (footer contact details deferred, §27 C20), and links "Browse Harvests" to `/batches` (§27 C19).
9. **Footer (v1.11, §27 C20):** brand-950 band, site-wide from the root layout (sticky via the flex-column shell). Brand column wider (onDark logo variant + description + social row: current X/Facebook/Instagram/LinkedIn/YouTube SVGs — lucide ships no brand icons — in circular ring buttons, hrefs centralized placeholders in `social-links.ts` pending real profile URLs, §27 C21), then Explore / For Farmers / Support columns from centralized typed `footer-links.ts` — homepage heading anchors resolve today, remaining links are PAGE-INVENTORY planned routes (the existing navbar precedent). Bottom bar: hairline divider, dynamic-year `© KrishiHaat. All rights reserved.` left, "farm to home, pre-ordered" tagline right. A floating leaf back-to-top button (appears after 600px scroll, reduced-motion instant) is mounted site-wide beside the footer (§27 C21). Deferred until real inputs exist (§27 C20): newsletter (no API — omitted), contact values, crop categories (until the crops API), Terms/Privacy (no pages — unlinked). Component files live in subfolders: `src/components/layout/navbar/` (Navbar, Desktop/MobileNavigation, NavbarActions, NavbarLogo, UserMenu, nav-links) and `src/components/layout/footer/` (Footer, FooterBrand, FooterNavigation, FooterSocialLinks, BackToTopButton, footer-links, social-links, SocialIcons).

## 9. Batch Card (signature component)

Fixed structure, equal heights via flex column + `mt-auto` footer: image (aspect 4/3, object-cover) with Sold-Out chip overlay when derived; body — crop eyebrow (category • district), DM Sans 600 title 18px (2-line clamp), farm name `by {farmName}` muted; meta rows with icons: harvest date, price `৳{price}/kg`; **progress bar** `availableKg/totalKg` + caption *"740 of 2,000 kg left"* (the identity element); footer: min-order note + full-width **View Details** button. Hover: subtle lift (`translateY(-2px)` + shadow) — Motion, reduced-motion safe (§14). Whole card NOT a link (button only) for a11y clarity.

## 10. Batch Details Layout

Two-column ≥lg: left gallery (image 4/3 + caption strip farm/district); right sticky purchase panel (title, crop/category, price big tabular, key facts grid: harvest date · min order · delivery charge · district; progress bar + kg left; operator summary card: farm, operator, district, "Verified" chip when applicable; Pre-order CTA with gating states per SRS FR-027 — reason text always visible). Below: description section; mobile = single column with CTA panel after facts (sticky bottom bar on mobile **[Recommendation]** optional).

## 11. Authentication Pages

Auth pages live in the `(auth)` route group layout: no Navbar/Footer (public pages render them via the `(public)` layout). They share the split-screen shell (`AuthSplitLayout`: container max-w-7xl, grid `lg:grid-cols-2`, "Back to Home" at the top-left of the form column) and the shared `AuthBrandPanel` (~42%, hidden <lg). **Registration (P-07)** right form panel (max 560px): "Create your account" + supporting text, form card (border, soft shadow, p-6 sm:p-8), "Already have an account? Log in" → `/login`. Mobile: single column, branding panel hidden, form full width. **Login (P-06)** right form panel: "Welcome Back" + supporting text, email/password fields (show/hide toggle), "Sign In" submit, "Don't have an account? Create an account" → `/register`, "OR CONTINUE WITH" divider, Google button (present but inert until the Google provider is configured). Calm form (label above input, helper/error under), district = native `<select>` (64, searchable native on mobile), account-type = radio cards (Buyer / Operator) revealing Farm Name field (register only); password visibility toggle; primary submit full-width. Inline errors only — toasts supplement (success/duplicate), never replace field errors. The registration form (P-07) also carries an optional Profile Image (`file` input, `accept="image/*"`).

## 12–14. Dashboards (shared shell, role content — details PAGE-INVENTORY)

Shared: sidebar + topbar (photo/name/role badge + Back to Home), content bg = `cream` `#F7F5EC` (v1.1: the former `#F7F5EF` intermediate shade is retired — dashboards differentiate by white cards and the sidebar, not a near-identical fourth background, §27 C2), white cards, tabular numbers, one badge colour map. Each role home pairs its stat cards with a recent-activity list (buyer: latest orders; operator: latest batches/orders; admin: latest transactions) derived from the same existing endpoints — an activity *view*, never a new entity or collection (§27 C10). **Buyer:** stat cards row (4), orders table→cards. **Operator:** unverified banner (amber-50 strip, icon + text + disabled Add-Batch explanation — visible but not alarmist), stats, forms in white cards, buyer-list table. **Admin:** stats + chart card (Recharts, brand/harvest series, labelled axes + data table fallback for a11y), CRUD tables with row actions (icon buttons + labels), verify toggle with confirmation.

## 15. Forms

One `FormField` pattern everywhere: label (14px medium, ink) → input (44px min-height, white, `line` border, focus ring brand-700 2px offset) → helper (12px muted) / error (12px danger, `role=alert`/`aria-describedby`). Read-only fields render as disabled text rows, not grey inputs. Radio-cards for account type; native select for district/crop; date input for harvest (min=today via JS+server double-check); number inputs `inputMode=numeric` for kg/money; image field = upload dropzone preview + URL fallback. Submit = primary full-width on auth, right-aligned on dashboard forms; pending state disables + spinner label ("Placing pre-order…").

## 16. Tables

Desktop: header row (12px uppercase muted, hairline), row padding 12–16px, zebra-none (hairlines only), tabular numbers right-aligned for kg/amounts, status badges, row actions as labelled ghost icon-buttons. Mobile (<md): each row becomes a stacked card (title, key facts, actions full-width) — implemented per-table in PAGE-INVENTORY, never horizontal squeeze. Tables always have `<caption>`/aria-label + scope headers.

## 17. Empty States

Centred icon (line-styled, brand-100 circle) + statement + single helpful action: batches ("No open harvests match — try clearing filters" + Clear button), orders ("No orders yet — Browse harvests"), payments, buyer lists, transactions. Never blank boxes, never error styling for mere emptiness.

## 18. Loading States

`loading.tsx` skeletons mirror final layout geometry (card-grid skeleton for lists, row skeletons for tables, panel skeleton for details) in `sand` with pulse animation (disabled under reduced-motion). Live regions: `aria-busy` on loading containers. No spinners-as-sole-content on full pages (spinner only inside buttons/transient panels).

## 19. Error States

- **Field errors:** inline under field (§15), summary toast for form-level failures.
- **Page errors:** `not-found.tsx` (farm illustration drawn simply — sprout/basket line art, brand colours) + serif headline + Back to Home; unknown batch id lands here.
- **Forbidden:** dedicated panel in-dashboard (icon + "This area belongs to {role}s" + link to own dashboard) vs silent redirects only for logged-out.
- **Payment outcomes:** success (brand check icon + order facts + My Orders), fail/cancel (muted icon + "Nothing was charged" + Back to batch) — see PAGE-INVENTORY.
- **API/network failure:** inline panel with Retry button; never raw error JSON.

## 20. Toasts & Confirmation Dialogs

- **Toasts (sonner):** bottom-right desktop / top-centre mobile **[Recommendation]**, white surface, 16px radius, brand/danger left-accent icon, auto-dismiss 4s (errors persist 6s), `aria-live=polite` region. One toast per action outcome (no duplicates on retry).
- **Confirm modal:** centred 440px, overlay ink/50, title + consequence sentence + [Cancel ghost] [Confirm — danger for delete/cancel-batch, primary otherwise]; focus trapped, Esc cancels, returns focus. Used for: batch delete, batch cancel (refund-pending wording), crop delete-attempt feedback is toast-only (delete blocked server-side), verify/unverify confirm.

## 21. Accessibility (WCAG 2.2 AA target)

- Contrast: body text ≥4.5:1 (ink/muted on cream/white verified at build with a checker); large text ≥3:1; amber never carries body text. Fresh Leaf `#76A94C` likewise never carries text on cream/white (2.55–2.78:1) and never white text on itself — text on leaf is ink only (5.35:1, §2 table).
- Focus: visible `brand-700` ring on all interactive elements (never leaf green — 2.55:1 against cream fails the 3:1 non-text floor); logical tab order; skip-link "Skip to content" on public pages.
- Status/meaning never colour-alone (badges carry text; progress bar has caption + `aria-valuenow`).
- Images: descriptive `alt` (crop/farm), decorative marked empty; chart has data-table alternative.
- Motion: `prefers-reduced-motion` disables entrance/hover transforms (Motion `useReducedMotion` / CSS media), pulse skeletons become static.
- Forms: `<label htmlFor>`, `aria-describedby` errors, required marked in text (not colour), 44px targets.
- Language: `lang="en"`; any future Bangla toggle must set `lang` per locale.

## 22. Motion Guidelines

Purpose-bound only (assignment: banner + cards): one orchestrated hero entrance (fade+rise 24px, 500ms ease-out, once per page load), homepage card grid `whileInView` stagger ≤60ms/item on **first** view only (filter/page changes elsewhere render instantly), `BatchCard` hover lift 150ms (the signature card only — not a lift on every card in the system), modal/toast transitions 180ms, progress-bar width transition 400ms. Motion that answers an action (opening, expanding, confirming) is welcome; ambient decoration is not. **Forbidden:** parallax, marquee, auto-playing carousels-as-content, layout-shifting animations, >600ms anything, animations on data-critical numbers. All transforms opacity/translate only; reduced-motion ⇒ instant. Motion library = current `motion` package per F-13. (v1.1 narrowing per `frontend-design` skill — §27 C11.) **Hero slider exception (v1.4, §27 C13):** the homepage hero alone may autoplay (6s cycle, 1000ms background / 700ms foreground crossfades) because the owner brief explicitly requires a cinematic slider. Conditions: text does not change per slide, entrance animation runs once on mount only, autoplay pauses on hover/focus/manual toggle, `prefers-reduced-motion` disables autoplay and crossfades, one state drives bg+fg together, and controls remain keyboard-operable. This exception does not license autoplaying carousels elsewhere. Per-slide heading/subtext rotation is allowed under the same conditions (v1.5, C14) — search and CTAs stay static, and the rotating text zone has a fixed height per breakpoint so slide changes never shift the section height, background crop, or controls; hero text colours are cream (`text-cream` headings, `cream/85` subtext) with a Fresh Leaf kicker, and primary hero CTAs use Fresh Leaf solid with ink text.

## 23. Component Styling Principles (v1.1)

One system everywhere; hierarchy is expressed by **weight and contrast**, not by giving every element a different radius and shadow.

**Buttons (one primary action per view):**

| Form | Treatment | When |
|---|---|---|
| Primary | Deep Forest `#174D35` solid, white text (9.77:1), hover `brand-950` | The single main action (Browse/Pre-order/Save/Register) |
| Secondary | Fresh Leaf solid with **ink** text (5.35:1) — or its `brand-100` tint with forest text for lower emphasis | Positive supporting actions, highlights. Never white text on leaf |
| Ghost | Transparent, forest/`brand-700` text, hover `brand-100` wash | Nav/login, row actions, "View all" |
| Danger | `danger-700` solid, white text; confirm via §20 modal | Destructive only |

**Cards & surfaces:** white `surface` on cream, `line` hairline border, padding 20–24px (§4), radius `rounded-2xl` (16px) for content cards and the hero frame. Flat by default — elevation (shadow) is reserved for sticky bars, dropdowns, modals, and toasts, never a uniform soft shadow under every card. `BatchCard` (§9) is the only card with a hover lift.

**Controls & badges:** inputs/buttons `rounded-lg`, min-height 44px, focus ring per §21. Badges use the single §2 status map plus text labels; a leaf-green dot/icon may signal "positive" only beside its label. Chips on imagery (Sold Out, live-data) sit on solid ink/cream chips — never bare text over the photo.

**Implementation principles:** follow the `frontend-design` skill's restraint-first process (one memorable element per view — here the photography/StockProgress signature — everything else quiet); build within the existing Next.js App Router + TypeScript architecture as Server Components by default per COMPONENT-PLAN, reusing its component contracts; keep all values in the centralized `@theme` tokens above (no per-page hex/radius one-offs); introduce **no new dependencies** for this direction (the icon package remains the open build-time recommendation in COMPONENT-PLAN §8 note) and change no business logic, API, or backend requirement.

## 24. Photography & Imagery (v1.1)

- **Real photography only:** operator-supplied batch photos (via the existing `ImageField` upload/URL flow) and genuine farm/harvest photography for the hero. No AI-generated "farm" illustration, no stock-photo faking of a specific crop/farmer, no competitor imagery.
- **Subject rules:** the crop is identifiable and shown as harvested/sold; people, where present, are real farmers/workers in their own setting — never stock-model substitutes. No dark overlay text baked into images; captions/chips are live UI (§9), so they stay accurate when data changes.
- **Crop/format:** hero frame and batch imagery `next/image`, `object-cover`, 4/3 for cards/gallery (§9/§10), hero frame 4/3 desktop + 16/10 mobile/tablet (WIREFRAMES R-3, tightened for mobile height); alt text = crop + farm/district (descriptive, §21), decorative imagery marked empty. Loading placeholders are `sand` skeletons mirroring final geometry (§18) — no blank boxes, no layout shift.
- **Hero asset (v1.3):** `public/images/krishihaat-hero.webp` (1920×1280, WebP q80, ~198 KB, from the 5760×3840 original; EXIF stripped, colours unretouched, framed by `object-position` crop only) — a farmer holding a wicker basket of freshly harvested vegetables. **Source:** Pexels photo 4975353, "Farmer Holding Basket with Fresh Harvest of Fruits and Vegetables" (https://www.pexels.com/photo/farmer-holding-basket-with-fresh-harvest-of-fruits-and-vegetables-4975353), downloaded 17 Dec 2026. **Licence:** Pexels License (https://www.pexels.com/license/) — free personal/commercial use, attribution appreciated but not required, modification permitted; no unaltered resale or trademark use. Verified against the photo page's "Free" licence marking (Pexels blocks automated page retrieval — re-verify on the photo page itself before external publication). **Photographer:** Gustavo Fring by same-series attribution (sibling photos 4975344/4975401 from the same 20 Jul 2020 shoot are credited to him on Pexels; confirm on the photo page before external publication). Alt text describes the photograph without claiming a specific farmer or place. **Slider assets (v1.4):** `public/images/hero/hero-{field-rows,farmer-sunrise,produce-flatlay}.webp` (1920w WebP q80 derivatives of the owner-provided originals in `src/assates/` — misty crop rows, farmer harvesting at sunrise, produce flat-lay; the 1024px Pasar Fresh field image is held as spare, unused). **Licence: UNVERIFIED** — owner-provided files with no recorded source/licence; confirm rights before any external/production publication. The Pexels basket photo above remains in reserve for later homepage sections. **Crop card photos (v1.7):** `public/images/crops/{mango,vegetables,rice,fish,honey,spices}.webp` (≤1200w WebP q80 derivatives) — Pexels License (free commercial use, attribution appreciated not required): mango by Patchy Pat (7570879), vegetables by Sadat Ahmed (33083467), rice by masudar rahman (36063458), fish by Julia Volk (7292911), honey by Ekaterina Belinskaya (4921856), spices by Jacob Moseholt (4453879). Same retrieval caveat as the hero photo: Pexels blocks automated page loads — re-verify each photo page before external publication. **Journey stage-04 derivative:** `public/images/journey/delivered-fresh.webp` (1024px WebP q80) comes from the same unverified owner-provided `src/assates/` pool as the slider images (§24 above); the other three stages reuse assets credited above. **FAQ photo (v1.10):** `public/images/faq/farmer-help.webp` (1200w WebP q80, ~115 KB) is a derivative of the same unverified owner-provided `src/assates/` pool (farmer crouching beside a harvest basket) — licence UNVERIFIED, confirm rights before any external/production publication; alt text describes the photograph only.
- **Illustration** is limited to the original line-style mark/empty-state art (§1/§17/§19) in brand colours — one stroke style, never mixed with photography styles.

## 25. Page-Specific Direction — Summary (v1.1)

Normative detail stays in §8–§20, PAGE-INVENTORY, and COMPONENT-PLAN; this is the visual intent per surface:

- **Home:** photography-led hero with the v1.1 headline, search + browse actions, live-data chip; then featured batches, How It Works, verified-operator strip, Crops in Season (§8).
- **Harvest listing (`/batches`) & details:** identical `BatchCard` grammar everywhere (image, crop, operator, ৳/kg, kg left, harvest date, min order, one Pre-order/View Details action); search/filter/sort stays URL-driven (§6, P-03). Details page = gallery + sticky purchase panel (§10).
- **Dashboards:** one shell (sidebar + topbar), role-specific content only — stat cards, tables, recent-activity lists, role actions (Buyer: track/payments · Operator: batches/fulfilment · Admin: crops/users/verify/analytics). Quieter than public pages: same tokens, no hero photography, no extra decoration (§12–14, §27 C10).
- **Auth & payment results:** centred white card on cream, single primary action, calm honest outcome copy (§11/§19) — trust is built by consistency here, not ornament.

## 26. Do's and Don'ts (v1.1)

**Do:** spend forest green on headings + the one primary action · let cream/white carry backgrounds and content · use leaf green sparingly for highlights, badges, positive indicators · pair every status colour with a text label · ground every hero/card claim in live batch data · keep sentence-case, plain-verb copy consistent from button to toast · verify every new colour pair against §2 ratios before shipping.
**Don't:** put white or leaf text on Fresh Leaf, or leaf/harvest text on cream · treat leaf green as a status colour · stack gradients, glassmorphism, or decorative blobs behind content · give every card the same radius + soft shadow · letter-space all-caps eyebrows over every heading · accent one headline word in italic/colour · suffix buttons with arrows · animate every section/card on scroll · invent testimonials or ratings (except the clearly-marked dev mock, C18), stock farmers, or countdown urgency · copy any other marketplace's layout, imagery, or brand assets.

## 27. Conflicts Identified & Superseded Decisions (v1.1 register)

Recorded so future sessions don't quote v1.0 values from history. "Superseded" = replaced by the v1.1 owner direction; "Retained" = deliberately kept after review against the skill.

| # | Item | v1.0 | v1.1 resolution |
|---|---|---|---|
| C1 | Primary green | `brand-900 #14532D` headings; `brand-700 #1B7A43` primary buttons; `brand-600` hover | **Superseded:** Deep Forest `#174D35` is now `brand-900` (headings, mark, primary-button bg, white text 9.77:1); `brand-950` is the hover; `brand-700` retained for links/focus/progress; `brand-600` retired |
| C2 | Backgrounds | `cream #FAF6EE`; dashboard bg `#F7F5EF` | **Superseded:** Warm Cream `#F7F5EC` is the single `cream` token for public + dashboard content; `#FAF6EE`/`#F7F5EF` retired; `sand` retained for alt bands/skeletons |
| C3 | Fresh Leaf Green | — (did not exist; `brand-100` tint only) | **Added** as `leaf #76A94C` anchor with hard contrast limits (§2): ink-text-on-leaf only; never a text or status colour |
| C4 | Harvest amber | Accent: eyebrows, highlights, chart series 2 | **Retained, demoted:** tertiary only (chart series 2, unverified banner). Loses the eyebrow role (C6); still never body text (2.46:1) |
| C5 | Typography | Fraunces display + Inter body [Decision] | **Retained deliberately.** The skill flags cream+serif as a generic cluster, but the brief pins the cream/green palette and the serif is grounded in market/editorial vernacular, display-only. Skill refinements adopted instead: sentence-case labels, no single-word headline accents (§3) |
| C6 | Eyebrows/arrows | Amber all-caps hero eyebrow; "Browse Harvests →" CTA | **Removed** per skill anti-patterns: no eyebrow over the H1, no arrow-suffixed buttons, no routine all-caps chrome (micro-labels like table headers exempt) |
| C7 | Hero headline | "Pre-order this season's harvest, straight from the farmer" | **Superseded** by owner headline "Fresh Harvest, Straight from Farmers to Your Home"; pre-order mechanics stay in the subline |
| C8 | Hero search | Search only on `/batches` (P-03) | **Added** hero search submitting to existing `/batches?search=` — navigation reuse, no new backend requirement. PAGE-INVENTORY P-01 + COMPONENT-PLAN `SearchInput` updated to match |
| C9 | Verified-operator section | Trust-strip item only | **Expanded** to a real-data home section (§8 item 4), hidden when empty; no invented testimonials/ratings. PAGE-INVENTORY P-01 updated |
| C10 | Dashboard activity | Recent preview only as buyer `[Rec]` | **Generalised:** recent-activity lists on all three role homes, derived from existing endpoints — no new page, entity, or collection (5-collection invariant preserved) |
| C11 | Motion | Grid stagger + card hover lift generally | **Narrowed** per skill: one hero entrance, first-view homepage stagger only, hover lift on `BatchCard` only (§22). Library/assignment scope unchanged |
| C12 | Typography families | Fraunces (serif display) + Inter (body) **[Decision]**, retained in C5 | **Superseded by owner direction (v1.3):** Sora (600/700) for brand/headings + DM Sans (400/500/600) for body/UI/pricing (§3 mapping). Type scale sizes retained; card headings move to DM Sans 600 (BatchCard §9 loses its serif signature — identity now carried by Sora wordmark/headings + harvest-progress). C5's editorial-rationale is retired with the families |
| C13 | Homepage hero composition + motion | Cream hero, text left + single photo right, no gradient (C6), Motion: no auto-playing carousels / >600ms banned (§22, C11) | **Superseded for the hero only by owner direction (v1.4):** full-bleed synchronized bg+fg slider (3 slides from `src/assates/`, licence unverified — §24), left readability scrim, hero-only display clamp (§3), 6s autoplay with pause-on-hover/focus/toggle and reduced-motion-off (§22 exception). Live-data chip deferred until real batch data exists. All other sections/pages keep the cream system |
| C14 | Hero copy per slide + hero text colours | C13: static approved headline on all slides, white text, white solid CTAs | **Superseded by owner direction (v1.5):** kicker/heading/subtext rotate per slide (slide 1 keeps the approved headline), animated as one block with a min-height guard; search/CTAs static. Colours: Warm Cream headings + `cream/85` subtext, Fresh Leaf kicker, Leaf-solid primary CTAs with ink text. All other C13 conditions unchanged |
| C15 | Hero heading size + slide-1 headline length | C13/C14: clamp max 5.5rem (≈73px @1280), slide-1 headline "Fresh Harvest, Straight from Farmers to Your Home" (48 chars) wrapped to 4 lines on desktop and overflowed the fixed text zone into the search/CTAs | **Superseded by owner direction (v1.6):** clamp max 4.25rem (≈60px @1280, lh 1.05); headlines shortened on slides 1–2 ("Fresh harvest, straight from farmers" / "Picked by hand, at peak freshness"); desktop text zone raised to 380px fixed height. Meaning unchanged (direct-from-farmer promise, PRD FR-BROWSE-01) |
| C16 | Crops in Season data source | §8: tiles fed by live crop data with real counts; no fake data anywhere | **Mock-phase exception by owner direction (v1.7):** until the crops/batches API exists, the section renders TEMPORARY MOCK data isolated in `mock-crops.ts` (clearly banner-marked, code/docs only — no visible label). Farmer/district/count fields are omitted, never invented; cards link to the real future route `/batches?category=…`. Replace via the section's `crops` prop when the API lands; delete the mock file then |
| C17 | Second original extra homepage section | PRD FR-BROWSE-03: How It Works + one original themed section | **Superseded by owner direction (v1.8):** "From Our Fields to Your Table" storytelling timeline added after Crops in Season. Farm-side journey with existing photography only; no new claims, data, or functionality. Buyer process copy remains solely in How It Works |
| C18 | Buyer testimonials data | §1/§8/§26: never invented testimonials, ratings, or badges; ratings Optional post-gate (PRD §13); no review model/API exists | **Mock-phase exception by owner direction (v1.9), development only:** section renders clearly banner-marked TEMPORARY MOCK testimonials (`mock-testimonials.ts`, no ratings set, stars code-ready for real data). Empty-array prop renders the polished empty state. Mock must be replaced by real consented stories or removed before production/examiner-facing release |
| C19 | Third original extra homepage section + FAQ help channel | PRD FR-BROWSE-03 (one original themed section); §1/§26 no invented support channels; PRD §13 puts buyer↔operator messaging out of scope and no contact/support page or values exist | **Superseded by owner direction (v1.10):** "Got Questions? We've Got Answers." FAQ appended after Buyer stories (white band; sticky intro/photo/help column + single-open accordion, `ui/accordion` wrapper over installed `@base-ui/react`, no new dependency). All 10 answers grounded in implemented spec (ORDER-LIFECYCLE/PAYMENT-FLOW/PRD/API-SPEC) — no invented payment methods, cancellation rights, delivery guarantees, or notification promises. Help panel (owner-chosen) states messaging isn't available and points to the footer contact details (§7, values pending) plus `/batches`; no fake mailto/link. Eyebrow sentence-case per §26. Photo from the unverified `src/assates/` pool (§24) |
| C20 | Footer completeness (PRD FR-X-03) | §7 footer: quick links, crop categories, Contact (email/phone/address), X-logo socials, © year + tagline; brief also asked a newsletter block and FB/IG/LinkedIn/YouTube lucide icons | **Deferred by owner direction (v1.11):** footer ships brand-950 with onDark logo + description, Explore/For Farmers/Support columns (`footer-links.ts`; homepage anchors real today, other links PAGE-INVENTORY planned routes per navbar precedent), dynamic-year © + tagline bottom row. Deferred until real inputs exist, nothing faked: newsletter (no API anywhere — omitted entirely), socials (no configured URLs; installed lucide-react ships no brand icons — custom SVGs + real URLs slot in later; FR-X-03 deviation until then), contact values (none exist), crop categories (until the crops API lands, C16 logic), Terms/Privacy (no pages — unlinked). FAQ help-panel copy adjusted to stop pointing at footer contact details |
| C21 | Footer socials + back-to-top | C20: socials deferred (no configured URLs; lucide ships no brand icons, FR-X-03 wants the X logo) | **Superseded by owner direction (v1.12):** social row ships with current Simple Icons SVG paths (X/Facebook/Instagram/LinkedIn/YouTube, inlined — no new dependency) in circular ring buttons; hrefs are clearly-marked TEMPORARY PLACEHOLDERS (`#`) centralized in `social-links.ts` until the owner supplies real profile URLs (same mock-phase pattern as C16/C18; replace before production/examiner-facing release). Floating back-to-top button added site-wide (appears >600px scroll, §22 purpose-bound motion, instant under reduced motion). Layout folder split (owner direction): navbar components in `src/components/layout/navbar/`, footer components in `src/components/layout/footer/` |
| C22 | Registration page (`/register`) UI | P-07 (FR-AUTH-01…08); task's split-screen concept conflicts with normative centred 440px card — normative wins. Registration UI-only (no BetterAuth client yet); optional Profile Image added per owner direction (PNG/JPG via `accept="image/*"`, not required); Google button omitted until configured | **Superseded by owner direction (v1.13):** `/register` built as one centred 440px white card on cream (brand mark at top, heading "Create your account", supporting text), fields in normative order: Full name → Email → Profile Image (optional) → Password (rules hint) → Phone → District (native select, options pending `lib/districts.ts`) → Account type radio cards (Buyer/Operator) → Farm Name (required iff Operator). Password visibility toggle; primary submit full-width; "Already have an account? Sign in" → `/login`. Inline errors only; validation mirrors documented rules (password ≥6 + upper+lower; email format; phone; district ∈ 64; operator ⇒ farmName). No confirm-password, no Google (not configured). Refined layout (owner direction, v1.14): desktop split-screen within a 1280px container — left branding panel (~42%, hidden <lg) with brand mark, "Grow Together. Trade Better.", description, three trust points and a farmer-sunrise photograph; right form panel (~58%, max 560px) with "Back to Home" (top-left), "Create your account" + supporting text, form card (border, soft shadow, p-6 sm:p-8), and "Already have an account? Log in" → `/login`. Auth pages moved to the `(auth)` route group layout (no Navbar/Footer); public pages (incl. home) moved to the `(public)` route group layout (Navbar/Footer/Back-to-top). |
| C23 | Auth UI integration states | C22: auth pages UI-only (submit inert); navbar showed static Login/Register | **Implemented (v1.16):** navbar is session-aware (`AuthNav`: Login/Register when logged out, avatar menu with real logout when logged in); register/login submit through the centralized Better Auth client with disabled/spinner states ("Creating account…"/"Signing in…"), inline field errors (duplicate email → email field) and a form-level `role=alert` error; Google button now calls social sign-in; password rules still mirrored client-side; district select populated from the canonical 64-list (`lib/districts.ts`); reusable `ProtectedRoute` guard added for future dashboards (UX only — server stays the boundary) |
| C24 | Navbar account menu content | §7: avatar button dropdown with name, role badge, Dashboard, Logout | **Refined (v1.17, real session data):** trigger = avatar + truncated name (name hidden <sm, never breaks layout); dropdown = large avatar, full name, email, role badge, role-based Dashboard link, Sign out; initials fallback when `user.image` is absent; loading skeleton until `useSession` resolves; Profile link deferred until a profile route exists; mobile drawer account block shows the same name/email/role |
| C25 | Dashboard shell + role surfaces | P-11…P-20 planned; only navbar links existed (`/dashboard/*` 404) | **Implemented (v1.18):** independent `/dashboard` layout (no public Navbar/Footer) with role-aware Sidebar (264px / 76px icon rail, Sheet below 768px), 64px sticky header + real-session user menu, per-role subtree guards, `/dashboard` role redirect, profile page via Better Auth, admin crops/users/harvests pages, operator harvests pages, and a stat ledger fed by real endpoints. Buyer orders/payments and admin transactions remain unbuilt until the orders/payments API exists; their nav items are omitted rather than left as dead links |
| C26 | Crops in Season data source (resolves C16) | Homepage cards on temporary mock (`mock-crops.ts`); crops collection empty | **Resolved (v1.18):** the six homepage crops are seeded into MongoDB (one-time seed, upsert by name, admin-schema-shaped documents; seed script removed afterwards at owner request) and the section now fetches `GET /api/v1/crops`. Mock file deleted. Mock-only fields (`pricePerKgFrom`, preorder status chip) render only when live batch data supplies them. Image values may be same-site paths (`/images/crops/…`); admin dialog + server validator accept both http(s) URLs and same-origin paths |
| C27 | Buyer/Admin dashboard redesign (premium UI pass) | Functional but plain dashboards (v1.18 shell) | **Redesigned (v1.18):** shared shell polished (sidebar active bar + icon chip, header page title from nav config); Buyer — editorial welcome with primary CTA, ledger (Total/Active/Completed/Pending), upcoming-deliveries strip from live orders, enriched recent-order rows (order date + View details), in-season crop tiles from the crops API; Admin — “Platform Overview” heading, ledger with emphasized revenue + total orders, tracked revenue bars, recent-users activity list, Transactions quick action. Additive stats fields only (`completedOrders`/`pendingOrders`/`totalOrders`); no routes, APIs, or logic changed. One mount fade (reduced-motion safe) per page |
| C28 | Route protection layer | Client-side guards only (`ProtectedRoute`); direct URL entry reached the page shell before the client guard ran | **Proxy added (v1.18):** `src/proxy.ts` (Next 16 convention) verifies the session server-side via Better Auth `get-session` (cookie forwarded, never trusted alone), redirects unauthenticated dashboard hits to `/login?returnTo=…`, bounces wrong-role dashboards (any depth) to the user's own role home, forwards signed-in users away from `/login`/`/register`, and sends bare `/dashboard` to the role home. Dashboard responses carry `Cache-Control: no-store` (back-after-logout safe). Client guards + backend JWT/DB-role checks remain the deeper layers; proxy is early UX defence only |
| C29 | Admin role-change control | Admin user table was read-only for roles (verify only); no path to promote/demote accounts after registration | **Super-admin role change (v1.18):** role cell becomes a compact shadcn `Select` (controlled to current role) for the super admin actor only — picking a value opens an `AlertDialog` confirmation (identity row, current → new badges, plain-language consequence, destructive styling when admin access is removed) and success fires a `sonner` toast (`Role changed — {name} is now {label}`) before refresh. Super admin row gets a solid Deep Forest `Super admin` badge (Crown) + lock; own row shows "You"; regular admins see badges only plus a note that only the super admin can change roles. Server enforces everything (ADR-005); UI hiding is disclosure only |
| C30 | Responsive dashboard tables polish | All 8 dashboard tables already had `md:hidden` card twins (earlier sessions), but several cards squeezed fields into unlabeled truncated lines and shared one skeleton shape across breakpoints | **Polish pass (v1.18):** Buyer orders card gets a labeled Quantity/Total pair row; the payments family (buyer, operator, admin transactions) gets labeled Tran ID / Buyer / Operator / Method / Date lines — admin transactions previously truncated buyer→operator into one line and omitted Method on mobile; operator batch-orders delivery address now wraps with a “Deliver to” label instead of truncating; loading skeletons split into mobile bordered card skeletons + desktop rows (same data, CSS-only, no extra fetches); admin transactions table/card switch moved `md`→`lg` (8-column density at tablet). No APIs, logic, filters, or actions changed; the established per-page `hidden md:block` / `md:hidden` card pattern is retained |

## 28. Reference Inspiration Map (v1.2 — patterns only, nothing copied)

Visual references inform *patterns*; KrishiHaat's tokens (§2), components (§9/§23), and PRD requirements always win over any reference. Only **Field & Fable** exists as a file in this repo (`docs/referenceImg/Field & Fable…jpg`, stored twice identically) and is described below from the actual image; the other five are mapped at concept level from the brief that supplied them — no specific layout, copy, or asset is claimed or reproduced from them.

| Reference | Pattern adopted | KrishiHaat adaptation | Explicitly not adopted |
|---|---|---|---|
| **Field & Fable** (verified image) | Cream editorial hero panel framed by deep green; bold left-aligned headline + short subline + filled/outline CTA pair; layered harvest photography right; leaf glyph tight to the wordmark; generous whitespace; fine linear motif along the hero foot; small caption in the hero's lower corner | Headline/subline/CTAs per §8 (Browse Harvests primary, Sell Your Harvest ghost); the 3-photo collage becomes **one operator-supplied batch photograph + live-data chip** (real top batch, never decorative stock); the wave motif becomes KrishiHaat's own linear signature — the harvest-progress bar; the corner caption becomes that live-data chip; deep green appears as footer/photo-frame accent, not a literal page-in-green-frame | Subscription "box" concept, cart, pill-button-everywhere, wave pattern, and promotional claims ("Free shipping on first order" would be false here — delivery is a per-batch operator charge, PRD) |
| **Farmers Marketplace** | Listing-page grammar: search-first header, visible filter controls, uniform product cards | Filters bound to the actual data model — title/crop search, category, farm district, price/harvest sort, URL params, result count, 9/page pagination (§4 WIREFRAMES); cards carry farm identity + harvest progress, not seller ratings | Seller storefronts, ratings/reviews, multi-vendor cart/checkout (PRD §13 out of scope) |
| **Ecoland** | Detail-page hierarchy: gallery first, then title → price → key facts → seller card → action, in one unbroken visual order | Facts grid = batch fields only (harvest date, min order, delivery charge, district, kg left); operator card is the trust anchor with the Verified chip shown only when true; purchase panel sticky on desktop (§5 WIREFRAMES). PRD requires one large image, so the "gallery" pattern reduces to image + caption strip — **no carousel invented** | Review tabs, related-product carousels, certification badges KrishiHaat cannot substantiate |
| **Organic Food eCommerce** | Clean, uniform product grid; filter state always visible; calibre-consistent cards | Mandated 3/2/1 grid, equal-height cards, server-side URL-synced filters (§4 WIREFRAMES); badges limited to status-derived ones + Sold Out (§2) | Mega-nav category trees, "organic certified" style claims, promo badge clutter |
| **Farm-to-Table Website** | Real agricultural photography as the primary visual material; homepage section rhythm (promise → products → how it works → farms) | Photography is operator/batch-supplied (§24); text sits on cream beside the photo (contrast-safe) rather than overlaid on imagery; farm/verified sections render only with real data, hidden when empty (§8) | Blog/journal content sections, stock-photo people presented as KrishiHaat farmers, text-over-photo heroes |
| **Verdant** | Minimal cream-and-green restraint: green spent only where it means something | Already KrishiHaat's core rule (§2 "without mechanics", §23 hierarchy) — forest for headings/one primary action, leaf sparing, dashboards the quiet version of the same system | Minimalism that would hide mandated information (filters, facts, status labels stay visible) |

**Cross-cutting rules:** one identity across public pages and all three dashboards (dashboards = same tokens, quieter, no hero photography); Motion stays subordinate and purposeful (§22 — references' animation language is not imported); photography is real and operator/batch-supplied (§24); adopt/reject decisions above change no business requirement, API, or architecture. The portfolio board in `docs/referenceImg/` (GreenAura) was reviewed but is **not** a named reference — its freshness-score %, wishlist hearts, cart buttons, and same-day-delivery claims are incompatible with PRD scope and are not adopted.

*Companions: `PAGE-INVENTORY.md` (per-page spec), `COMPONENT-PLAN.md` (component contracts), `WIREFRAMES.md` (text wireframes + layout per page; §12 there registers open decisions as Recommendations).*
