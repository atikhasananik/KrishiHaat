# Design Direction — KrishiHaat Visual Identity

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 · **Specification only — no UI implemented or modified by this task** |
| Inputs | Assignment UI rules; PRODUCT-VISION; PERSONAS; USER-JOURNEYS; COMPETITOR-RESEARCH §5–6 (patterns, never copied execution) |
| Current scaffold note | `krishihaat/src/app/globals.css` is still the create-next-app default (white/zinc, Geist). Everything below **replaces** it at build time; token names here are the contract for that replacement. |

## 1. Brand Identity

- **Name/wordmark:** *KrishiHaat* — one word, camel-cased ("Krishi" + "Haat" = farm market), set in the display serif (see §3), never letterspaced or outlined. Navbar wordmark stays identical size/style on every page (assignment rule).
- **Mark:** a simple **leaf-in-basket / sprout** glyph drawn in one colour (brand-900 on cream; cream on brand-900 in footer). Original geometric mark — no competitor logo language, no stock illustration style.
- **Voice in UI copy:** plain, concrete, farmer-forward: quantities in kg, dates spelled out ("Harvests 10 June"), farm/district named, money shown as exact BDT totals. No hype adjectives in transactional surfaces.
- **Identity in one line:** *a calm, ledger-honest farm market* — cream paper background, deep leaf green ink, one harvest-amber accent used sparingly, generous whitespace, photography-forward cards. **Explicitly not:** gradient heroes, glassmorphism, neon, dense promo grids, or stock "AI farm" illustration.

## 2. Colour Palette (design tokens)

Tailwind v4 `@theme` tokens (implement in `globals.css` at build):

| Token | Hex | Role |
|---|---|---|
| `brand-950` | `#0B2E1F` | Footer background, deepest headings on cream |
| `brand-900` | `#14532D` | Primary text headings, logo mark |
| `brand-700` | `#1B7A43` | Primary buttons/links (white text ≈ ≥4.5:1) |
| `brand-600` | `#176B3A` | Primary hover/active |
| `brand-100` | `#E4F0E6` | Tints: icon chips, selected nav pill, success badge bg |
| `cream` | `#FAF6EE` | Page background (public) |
| `surface` | `#FFFFFF` | Cards, tables, modals |
| `sand` | `#F3ECDC` | Alt section bands, skeleton base |
| `harvest` | `#D98E04` | **Accent only**: eyebrow labels, Sold-Out-adjacent highlights, chart series 2. Never body text on cream (contrast) |
| `ink` | `#1E2A23` | Body text |
| `muted` | `#5C6E62` | Secondary text (≥4.5:1 on cream/white at 14px+) |
| `line` | `#DDE6DC` | Borders/dividers |
| `danger-700` | `#B3261E` | Destructive actions, failed/error text |
| `danger-50` | `#FDECEA` | Error tint backgrounds |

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

| Role | Family **[Decision]** | Notes |
|---|---|---|
| Display/headings | **Fraunces** (serif, incl. optical sizing) via `next/font` | Gives the market-stall/editorial character competitors lack; weights 500/600/700 |
| Body/UI | **Inter** via `next/font` | Neutral legibility at 14–16px in dashboards/tables |
| Numbers/money | Inter with tabular figures (`font-feature-settings: "tnum"`) | Prices/totals align in tables/cards |

> Verify both families load via `next/font/google` at build (fallback stacks: `Georgia, serif` / `system-ui, sans-serif`). Bangla shaping is out of scope unless the optional BN toggle is built — then add a Bangla-capable family decision at that time.

**Type scale (desktop → mobile):** Display hero `40/48 → 32/40` · H1 page `32/40 → 26/34` · H2 section `24/32` · H3 card/table titles `18/26` · Body `16/26` · Small `14/21` · Caption/eyebrow `12/16` uppercase tracking-wide (amber eyebrow only). Headings keep **one** style system-wide (assignment consistency rule); paragraph measure ≤ 68ch on prose pages.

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
| Auth forms | 440px centred card | page padding 16px |
| Dashboards | **Full width** minus sidebar; inner padding 24–32px | stats grid `auto-fit minmax(220px,1fr)` |

Sidebar: 264px expanded / 76px icon rail collapsed / off-canvas under `lg` (1024) with scrim. Topbar height 64px sticky.

## 6. Responsive Breakpoints

Tailwind v4 defaults **[confirm at build]**: `sm 640 · md 768 · lg 1024 · xl 1280`. Mandated behaviours (assignment): batch grid **1 col <768 → 2 cols md → 3 cols ≥lg**; navbar hamburger <md (768) (links move to drawer; avatar menu stays reachable); dashboard sidebar off-canvas <lg; tables → card lists <md (per-page spec in PAGE-INVENTORY); hero stacks text-over-image <lg. Touch targets ≥44px height everywhere interactive.

## 7. Navigation

- **Navbar (public + dashboard topbar share brand block):** sticky, cream/95 blur-free solid (no glass), bottom hairline `line`. Left: mark + wordmark (link `/`). Centre/left links: Home, Harvest Batches, AI Assistant, About — active link = brand-700 text + 2px underline offset (not colour alone). Right: logged-out → *Login* (ghost) + *Register* (primary); logged-in → avatar button opening dropdown (name, role badge, Dashboard, Logout), `aria-haspopup/menu`, Esc/outside-click close, focus trap-lite (return focus to trigger). Mobile: hamburger → drawer with same links + auth actions.
- **Footer:** brand-950 background, cream text: logo+tagline, Quick Links, Crop categories (anchor to `/batches?category=…`), Contact (email/phone/address), socials with **X logo** (assignment), bottom row © year + "KrishiHaat — farm to home, pre-ordered". Sticky-footer layout via flex column min-h-screen.
- **Dashboard sidebar:** sections grouped *Overview / Manage / Account* per role (PAGE-INVENTORY); active item = brand-100 pill + brand-900 label; collapse toggle persists per-session; footer of sidebar: *Back to Home*.

## 8. Homepage Layout (composition)

1. **Hero** (cream, no gradient): left — amber eyebrow "PRE-ORDER THE HARVEST", serif H1 *"Pre-order this season's harvest, straight from the farmer"*, one-line sub (paid before harvest · picked after you order), CTAs [Browse Harvests →] [Sell Your Harvest ghost]. Right — one strong farm/harvest photograph in rounded-2xl frame with a **live-data chip** overlay (e.g. "2,000 kg Himsagar · Rajshahi · harvests 10 June") sourced from the top batch — real data, not decoration. Trust strip under hero: three text items with icons (Verified farmer groups · Paid securely online · Tracked to your door).
2. **Open Harvest Batches:** section header (H2 + "View all" link), 6-card grid (COMPONENT-PLAN BatchCard with harvest-progress signature).
3. **How KrishiHaat Works:** 4 numbered steps on sand band; step 4 honest copy ("dispatched after harvest; if a harvest fails, paid orders show Refund Pending").
4. **Extra section (original):** "Crops in season" — category tiles fed from live crop data (real counts), or district highlights; static-only fallback if data thin. No testimonials with invented quotes.
5. Footer.

## 9. Batch Card (signature component)

Fixed structure, equal heights via flex column + `mt-auto` footer: image (aspect 4/3, object-cover) with Sold-Out chip overlay when derived; body — crop eyebrow (category • district), serif title 18px (2-line clamp), farm name `by {farmName}` muted; meta rows with icons: harvest date, price `৳{price}/kg`; **progress bar** `availableKg/totalKg` + caption *"740 of 2,000 kg left"* (the identity element); footer: min-order note + full-width **View Details** button. Hover: subtle lift (`translateY(-2px)` + shadow) — Motion, reduced-motion safe (§14). Whole card NOT a link (button only) for a11y clarity.

## 10. Batch Details Layout

Two-column ≥lg: left gallery (image 4/3 + caption strip farm/district); right sticky purchase panel (title, crop/category, price big tabular, key facts grid: harvest date · min order · delivery charge · district; progress bar + kg left; operator summary card: farm, operator, district, "Verified" chip when applicable; Pre-order CTA with gating states per SRS FR-027 — reason text always visible). Below: description section; mobile = single column with CTA panel after facts (sticky bottom bar on mobile **[Recommendation]** optional).

## 11. Authentication Pages

Centred 440px card on cream with subtle top brand mark; calm form (label above input, helper/error under), district = native `<select>` (64, searchable native on mobile), account-type = radio cards (Buyer / Operator) revealing Farm Name field; password visibility toggle; primary submit full-width; divider + Google button (outline, Google "G" svg); footer link to the other auth page. Inline errors only — toasts supplement (success/duplicate), never replace field errors.

## 12–14. Dashboards (shared shell, role content — details PAGE-INVENTORY)

Shared: sidebar + topbar (photo/name/role badge + Back to Home), content bg `#F7F5EF` (between cream and white), white cards, tabular numbers, one badge colour map. **Buyer:** stat cards row (4), orders table→cards. **Operator:** unverified banner (amber-50 strip, icon + text + disabled Add-Batch explanation — visible but not alarmist), stats, forms in white cards, buyer-list table. **Admin:** stats + chart card (Recharts, brand/harvest series, labelled axes + data table fallback for a11y), CRUD tables with row actions (icon buttons + labels), verify toggle with confirmation.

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

- Contrast: body text ≥4.5:1 (ink/muted on cream/white verified at build with a checker); large text ≥3:1; amber never carries body text.
- Focus: visible `brand-700` ring on all interactive elements; logical tab order; skip-link "Skip to content" on public pages.
- Status/meaning never colour-alone (badges carry text; progress bar has caption + `aria-valuenow`).
- Images: descriptive `alt` (crop/farm), decorative marked empty; chart has data-table alternative.
- Motion: `prefers-reduced-motion` disables entrance/hover transforms (Motion `useReducedMotion` / CSS media), pulse skeletons become static.
- Forms: `<label htmlFor>`, `aria-describedby` errors, required marked in text (not colour), 44px targets.
- Language: `lang="en"`; any future Bangla toggle must set `lang` per locale.

## 22. Motion Guidelines

Purpose-bound only (assignment: banner + cards): hero entrance (fade+rise 24px, 500ms ease-out, once), card grid `whileInView` stagger ≤60ms/item, hover lift 150ms, modal/toast transitions 180ms, progress-bar width transition 400ms. **Forbidden:** parallax, marquee, auto-playing carousels-as-content, layout-shifting animations, >600ms anything, animations on data-critical numbers. All transforms opacity/translate only; reduced-motion ⇒ instant. Motion library = current `motion` package per F-13.

*Companions: `PAGE-INVENTORY.md` (per-page spec), `COMPONENT-PLAN.md` (component contracts).*
