# Wireframes & Visual Specification — KrishiHaat (no Figma)

| Field | Value |
|---|---|
| Version | 1.0 — 17 Dec 2026 · **Specification only — no UI implemented or modified by this task** |
| Purpose | Text wireframes + layout rules detailed enough to implement every page consistently without a Figma file |
| Normative sources | `DESIGN-DIRECTION.md` (tokens/type/spacing/a11y — wins on any conflict with §1 restatements here), `PAGE-INVENTORY.md` (routes/sections/data), `COMPONENT-PLAN.md` (component contracts), PRD §8 (FR-BROWSE/ORD/BDASH/ODASH/ADASH/AUTH), `PROJECT-CONTEXT.md` |
| Scope of wireframes | Home · Harvest listing · Harvest details · Login · Register · Buyer dashboard · Operator dashboard · Admin dashboard (+ shared shells/state templates). About, AI assistant, payment-result pages, and profile are **not** re-wireframed here — their existing specs in PAGE-INVENTORY/DESIGN-DIRECTION stand |
| Inspiration | Pattern-level only, from `COMPETITOR-RESEARCH.md` §4–6 (Chaldal, Khaas Food, LocalHarvest) and the v1.2 reference map in `DESIGN-DIRECTION.md` §28 (Field & Fable, Farmers Marketplace, Ecoland, Organic Food eCommerce, Farm-to-Table, Verdant): value-prop hero, seasonal framing, item-level honest proof (progress, kg sold), count+sort transparency, farm identity on the card. No layout, imagery, or brand asset is copied; KrishiHaat's signature is the harvest-progress bar + radical price anatomy (kg × price + delivery = total) |

**Labelling convention:** unlabelled = decided in a source doc above. **[Recommendation]** = proposed here, *not* a requirement — see §12 register. Anything marked Recommendation must not displace a [Required] PRD item.

## How to read the wireframes

- Boxes are layout regions, not final visuals. `[Label]` = button/link. `{Badge}` = status chip. `≈` = skeleton block (loading, §10). Annotations in the right margin state size/behaviour.
- Desktop ASCII is drawn at container width 1280 (public) — column counts are the rule, character counts are illustrative.
- "Grid" references §1.5. Heights in px are minimums unless marked fixed.

## 1. Design system (consolidated — DESIGN-DIRECTION is normative)

### 1.1 Colour tokens

| Token | Hex | Role | Text on it |
|---|---|---|---|
| `brand-900` (Deep Forest) | `#174D35` | Headings, logo, primary buttons, nav accents | White 9.77:1 |
| `leaf` (Fresh Leaf) | `#76A94C` | Badges, highlights, positive indicators, secondary accents | Ink only (5.35:1); **never white text, never leaf text on cream/white** |
| `cream` (Warm Cream) | `#F7F5EC` | Page background (public + dashboard content) | Ink 13.63:1, muted 4.98:1 |
| `surface` (White) | `#FFFFFF` | Cards, forms, tables, modals | Ink 13.63:1 |
| `brand-950` | `#0B2E1F` | Footer bg, primary hover | Cream text |
| `brand-700` | `#1B7A43` | Links, focus ring, progress fill | On cream 4.92:1, on white 5.37:1 |
| `brand-100` | `#E4F0E6` | Tints: icon chips, selected nav, success badge bg | — |
| `sand` | `#F3ECDC` | Alt section bands, skeleton base | — |
| `harvest` | `#D98E04` | Tertiary only: chart series 2, unverified banner | Never text (2.46:1 on cream) |
| `ink` / `muted` / `line` | `#1E2A23` / `#5C6E62` / `#DDE6DC` | Body text / secondary text / borders | Muted ≥14px only |
| `danger-700` / `danger-50` | `#B3261E` / `#FDECEA` | Destructive, failed states | Text label always beside colour |

Status badges (one map everywhere, DESIGN-DIRECTION §2): open/confirmed/paid/delivered/VALID = brand-100 bg + brand-900 text · pending/unpaid = sand + `#7A5A00` · dispatched = `#E3ECFA` + `#1D4E89` · cancelled/failed = danger-50 + danger-700 · refund_pending = `#F0E5FA` + `#5B21B6` (distinct from failed!) · Sold Out = ink chip, cream text. Every badge carries its text label — colour is never the only signal.

### 1.2 Typography

Sora (brand/headings, 600/700) + DM Sans (body/UI/pricing, 400/500/600; card headings DM Sans 600, standalone H3 Sora 600 — DESIGN-DIRECTION §3 mapping). Scale — display hero 40/48→32/40 · H1 32/40→26/34 · H2 24/32 · H3 18/26 · body 16/26 · small 14/21 · caption 12/16. Sentence case everywhere except table headers/badge micro-labels. Prose measure ≤68ch. (Full rules: DESIGN-DIRECTION §3.)

### 1.3 Spacing & containers

4px base scale (4/8/12/16/24/32/40/48/64/80/96). Sections `py-16` mobile → `py-24` desktop. Card padding 20–24px. Form field gap 16px. No one-off pixel values outside the scale.

| Context | Max width | Gutters |
|---|---|---|
| Public pages | 1280px | 16 mobile → 24 ≥md → 32 ≥xl |
| Prose (About etc.) | 720px centred | as above |
| Auth cards | 440px centred | 16px page padding |
| Dashboards | fluid (100% − sidebar), inner padding 24–32px | stat grid `auto-fit minmax(220px,1fr)` |

### 1.4 Breakpoints & grids

Tailwind v4 defaults: `sm 640 · md 768 · lg 1024 · xl 1280`. Mandated: batch grid 1 col <768 → 2 cols md → 3 cols ≥lg. **[Recommendation R-1]** public pages use a 12-column grid at ≥lg (gutter 24px, container 1280) and 4 columns <md — column *counts* below are normative; the 12-col basis is the recommended implementation model.

### 1.5 Buttons, forms, cards, tables, nav (summary — details in DESIGN-DIRECTION §15/§16/§23, COMPONENT-PLAN)

- **Buttons:** min-height 44px (touch), sentence-case label, one primary (forest/white) per view. Secondary = leaf solid + ink text or leaf tint + forest text. Ghost = transparent + forest text. Danger = danger-700. Pending disables + spinner label ("Placing pre-order…"). **[Recommendation R-2]** heights: default 44px/16px text, large (hero/purchase) 48px.
- **Forms:** label 14px medium above input → input (white, `line` border, 44px, focus ring brand-700 2px offset) → helper/error 12px directly under (`aria-describedby`, `role=alert` on submit). Native `<select>` for district/crop/category/sort; `inputMode=numeric` for kg/money; read-only identity renders as text rows, not grey inputs.
- **Cards:** white, hairline border, `rounded-2xl`, flat (shadow only for sticky/modal/dropdown/toast). BatchCard anatomy in §4 below.
- **Tables:** header row 12px uppercase muted (the one permitted all-caps), hairlines, tabular numbers right-aligned, labelled ghost icon-button row actions. <md each row becomes a stacked card (never horizontal squeeze); every table has caption/scope headers.
- **Navigation:** sticky navbar, cream solid (no glass), identical wordmark size on every page; active link = brand-700 text + 2px underline (not colour alone). Footer on brand-950. Dashboard: 264px sidebar / 76px rail / off-canvas <lg, 64px sticky topbar.

---

## 2. Global shells

### 2.1 Public navbar + footer

```
DESKTOP ≥md (sticky, cream, hairline bottom)
┌──────────────────────────────────────────────────────────────────────────────┐
│ [leaf mark] KrishiHaat   Home  Harvest Batches  AI Assistant  About   (o)    │  left: brand block =
│                                                          Login  Register     │  link "/"
│  logged-out: Login=ghost, Register=primary(forest)      logged-in: avatar▾  │  avatar menu: name,
└──────────────────────────────────────────────────────────────────────────────┘  role badge, Dashboard, Logout

MOBILE <md
┌──────────────────────────────────┐
│ [mark] KrishiHaat          [≡]   │  ≡ opens drawer: same links + auth actions,
└──────────────────────────────────┘  avatar menu stays reachable (§6 DESIGN)

FOOTER (brand-950, cream text, all public pages)
┌────────────────┬────────────────┬────────────────┬────────────────┐
│ mark + tagline │ Quick Links    │ Crop categories  │ Contact        │
│ "farm to home, │ Home/Batches/  │ (→/batches?      │ email/phone/   │
│  pre-ordered"  │ AI/About/Login │  category=…)     │ address, X logo│
├────────────────┴────────────────┴────────────────┴────────────────┤
│ © {year} KrishiHaat — farm to home, pre-ordered                   │
└───────────────────────────────────────────────────────────────────┘
```

### 2.2 Dashboard shell (all roles — layouts identical, menus differ per §7–§9)

```
DESKTOP ≥lg                                    <lg: sidebar off-canvas + scrim
┌────────────┬───────────────────────────────────────────────────────────────┐
│ SIDEBAR    │ TOPBAR 64px sticky                                              │
│ 264px      │ Page title slot ……………… avatar / name / {RoleBadge} ▾          │
│ mark       ├───────────────────────────────────────────────────────────────┤   collapsed rail:
│ Overview   │                                                                 │   76px icons only,
│  • …       │   CONTENT (cream bg, padding 24–32, white cards)                │   toggle persists
│ Manage     │                                                                 │   per session
│  • …       │                                                                 │
│ Account    │                                                                 │
│ ────────── │                                                                 │
│ Back to Home│                                                                │
└────────────┴───────────────────────────────────────────────────────────────┘
```

Sidebar groups: **Overview / Manage / Account** as listed per role in §7–§9. Active item = brand-100 pill + brand-900 label + `aria-current=page`. Session unresolved ⇒ shell skeleton, never a login bounce (FR-X, AC-003.5).

---

## 3. Homepage (`/` · P-01 · FR-BROWSE-01…03)

**Section order (top→bottom):** Navbar → Hero (v1.4 slider, DESIGN §27 C13) → Trust strip **[deferred with homepage build]** → Open Harvest Batches (6) → How KrishiHaat Works → Verified farmer groups → Crops in Season → From Our Fields to Your Table → Buyer stories → FAQ → Footer.

```
DESKTOP ≥lg · full-bleed bg slider + left scrim; content container 1280
┌────────────────────────────────────────────────────────────────────────────┐
│ HERO (brand-950 ground; bg = slide photo full-bleed, crossfade 1000ms)    │
│ ┌──────────────────────────────┐  ┌──────────────────────────────────────┐ │
│ │ Fresh Harvest, Straight      │  │                                      │ │
│ │ from Farmers to Your Home    │  │   FOREGROUND PHOTO (same slide,      │ │
│ │ (Sora clamp, per-slide copy) │  │   framed rounded-2xl, crossfade     │ │
│ │ Paid before harvest, picked  │  │   700ms synced to bg)                │ │
│ │ after you order.             │  │                                      │ │
│ │ ┌──────────────────────────┐ │  └──────────────────────────────────────┘ │
│ │ │ Search harvests…      [Search]│ text col 7/12 · foreground col 5/12     │
│ │ └──────────────────────────┘ │                                            │
│ │ [Browse Harvests] [Sell Your Harvest]│                                │
│ └──────────────────────────────┘                                            │
│                                    ‹ ▬▬▬ ─── ─── 01/03 › ❚❚  (controls     │
│                                     bottom-right: prev, progress segments,  │
│                                     counter, next, pause; 6s autoplay)      │
├────────────────────────────────────────────────────────────────────────────┤
│ TRUST STRIP (3 items, icon + sentence): Verified farmer groups · Paid      │
│ securely online · Tracked to your door                                     │
├────────────────────────────────────────────────────────────────────────────┤
│ Open Harvest Batches                                    View all harvests  │  H2 left, link right
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                            │
│ │ BatchCard ×6 (3 cols × 2 rows — anatomy §4.1)                            │  gap-6
│ └─────────────┘ └─────────────┘ └─────────────┘                            │
├────────────────────────────────────────────────────────────────────────────┤
│ How KrishiHaat Works  (sand band)                                          │
│ ① Choose a harvest → ② Pre-order in kg → ③ Pay securely →                  │  numbered = true sequence
│ ④ Delivered after harvest (step 4 copy: "if a harvest fails, paid orders  │  honest refund line
│    show Refund Pending")                                                   │
├────────────────────────────────────────────────────────────────────────────┤
│ Verified farmer groups — real counts/districts or named verified farms,    │  render ONLY if data
│ linked to /batches?district=… ; section hidden entirely when empty         │  exists (no placeholders)
├────────────────────────────────────────────────────────────────────────────┤
│ Crops in Season — rich crop cards, 3-col grid (mock data until API, C16)    │
│ From Our Fields to Your Table — dark forest band, 4-stage photo timeline   │
│ Buyer stories — featured quote + 2 supporting cards (dev mock, C18)        │
│ FAQ — sticky help intro + farmer photo + honest help panel left,           │  single-open accordion,
│ single-open accordion (01–10) right; stacks on mobile (C19)                │  spec-grounded answers only
│ Footer — brand-950 band, brand + 3 link columns, © + tagline (C20)         │
└────────────────────────────────────────────────────────────────────────────┘
```

**Tablet (md–lg):** hero stacks over the same bg — text block full-width (H1 clamp), search + CTAs under subline, foreground photo below full-width `16/10`, controls bottom-right; batch grid 2 cols; How-it-Works 2×2; verified strip wraps 2-up; category tiles 3-up.

**Mobile (<md):** single column over bg — H1 clamp floor 38px, **left-aligned**; search row + CTAs on **one line** (compact mobile button sizing); foreground photo 16/10 below CTAs; controls row anchored bottom-right of the section (44px targets, counter hidden <400px); trust strip stacks 3 rows; batch grid 1 col with full-width cards; steps stack ①–④; verified strip stacks; tiles 2-up. Hero autoplay pauses on hover/focus/toggle and is disabled under `prefers-reduced-motion` (DESIGN §22 C13 exception).

**States:**
- *Loading:* first slide is `priority` (no skeleton needed for hero imagery — bg+fg render with the page); 6 card skeletons in grid geometry; sand band block for steps (never spinner-only page, DESIGN §18).
- *Empty:* zero open batches ⇒ batches section shows EmptyState ("No open harvests right now — check back after the next harvest" + [Browse all harvests]); shell/footer stay.
- *Error:* API failure ≥ section level only — inline retry panel inside the affected section (§10); hero/static sections still render.

## 4. Harvest listing (`/batches` · P-03 · FR-BROWSE-04, FR-DISC-01…05)

**Section order:** Navbar → page header (H1 + result count) → search/filter/sort bar → grid (9/page) → pagination → Footer.

```
DESKTOP ≥lg
┌────────────────────────────────────────────────────────────────────────────┐
│ Harvest Batches                              Showing 1–9 of 23 harvests    │  H1 + tabular count
│ ┌──────────────────┬──────────────────┬───────────────┬──────────────────┐ │
│ │ Search title/    │ Category ▾       │ District ▾    │ Sort: Harvest ▾  │  one row, gap-3;
│ │ crop…          ✕ │ (native select)  │ (native, 64)  │ Soonest (native) │  all values in URL
│ └──────────────────┴──────────────────┴───────────────┴──────────────────┘  params; change ⇒ page=1
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                            │
│ │ BatchCard   │ │ BatchCard   │ │ BatchCard   │   3 cols, gap-6            │
│ └─────────────┘ └─────────────┘ └─────────────┘                            │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                            │
│ │ BatchCard   │ │ BatchCard   │ │ BatchCard   │   9 per page (FR-DISC-05)  │
│ └─────────────┘ └─────────────┘ └─────────────┘                            │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                            │
│ │ BatchCard   │ │ BatchCard   │ │ BatchCard   │                            │
│ └─────────────┘ └─────────────┘ └─────────────┘                            │
│                    [‹ Prev]  1 2 3 … 9  [Next ›]                            │  aria-current=page;
│                                                                            │  ends disabled
└────────────────────────────────────────────────────────────────────────────┘
```

**4.1 BatchCard anatomy (identical on Home + Listing — the signature component, DESIGN §9):**

```
┌────────────────────────────┐
│ PHOTO 4/3 object-cover     │  {Sold Out} ink chip top-left overlay (derived,
│ ┌────────────────────────┐ │   availableKg=0) — never baked into image
│ │ {Sold Out}             │ │ │
│ └────────────────────────┘ │
├────────────────────────────┤
│ Fruit · Rajshahi           │  crop eyebrow 12px muted (category • district)
│ Himsagar Mango — Lot 7     │  DM Sans 600 18px, 2-line clamp
│ by Padma Orchard Group     │  farm name, muted
│ 📅 Harvests 10 June        │
│ ৳120/kg · min 5 kg         │
│ ▓▓▓▓▓▓░░░░ 740 of 2,000 kg left │  StockProgress: brand-700 fill, sand track,
│ [ View Details ]           │  caption + aria-valuenow; button only (card NOT a link)
└────────────────────────────┘  equal heights: flex col + mt-auto footer;
                                 hover lift BatchCard-only (DESIGN §22)
```

**Tablet (md):** filter bar wraps 2×2 (search full row, then category/district, sort right); grid 2 cols.
**Mobile (<md):** **[Recommendation R-4]** search full-width row 1; row 2: [Filters ▾] toggle + sort select — Filters expands a stacked panel (category, district full-width) **[Recommendation: collapsible panel over sticky bar; PAGE-INVENTORY P-03 left this open]**; grid 1 col; pagination Prev/numbers(scrollable)/Next, min 44px targets.

**States:**
- *Loading:* 9 card skeletons at final geometry; filter bar visible-but-disabled.
- *Empty (no matches):* EmptyState centred in grid area — "No open harvests match your search" + [Clear search and filters] (resets URL to bare `/batches`). Never error styling for emptiness.
- *Error:* grid area → retry panel (§10); header/filters stay; URL params preserved so Retry re-runs the same query.
- *Sold Out card:* chip + progress full + caption "0 of 2,000 kg left"; View Details stays enabled (details explain), ordering inside details is disabled with reason (§5).

---

## 5. Harvest details (`/batches/[id]` · P-04 · FR-BROWSE-05, FR-ORD-01…05)

**Section order:** Navbar → breadcrumb **[Recommendation R-5: "Harvest Batches / {title}" — not currently specified anywhere]** → two-column (gallery | sticky purchase panel) → description → operator trust line → Footer.

```
DESKTOP ≥lg · gallery col 7/12 | purchase panel col 5/12 (sticky top-24)
┌───────────────────────────────────┬────────────────────────────────────────┐
│ PHOTO 4/3 rounded-2xl             │ Fruit · Rajshahi                       │
│ ┌───────────────────────────────┐ │ Himsagar Mango — Lot 7 (Sora H1)   │
│ │ farm · district caption strip │ │ ৳120/kg  (28px tabular)                │
│ └───────────────────────────────┘ │ ────────────────────────────────────── │
│                                   │ Harvest date   10 June                 │
│ DESCRIPTION                       │ Min order      5 kg                    │
│ (prose ≤68ch: what/where/when,    │ Delivery       ৳60 flat                │
│ honest failure line: "If this     │ District       Rajshahi (farm)         │
│ harvest fails, paid orders show   │ ▓▓▓▓▓▓░░ 740 of 2,000 kg left         │
│ Refund Pending.")                 │ ────────────────────────────────────── │
│                                   │ OPERATOR CARD (white, hairline)        │
│                                   │ Padma Orchard Group · operator name    │
│                                   │ Rajshahi · {Verified operator} shield✓ │
│                                   │ (chip only when isVerified)            │
│                                   │ ────────────────────────────────────── │
│                                   │ PURCHASE PANEL (white card)            │
│                                   │ Name  [read-only row: session name]    │
│                                   │ Email [read-only row: session email]   │
│                                   │ Phone        [__________]              │
│                                   │ Delivery district [select ▾ 64]      │
│                                   │ Delivery address [________________]    │
│                                   │ Quantity (kg)  [−] 10 [+]  min 5       │
│                                   │ ┌──────────────────────────────────┐   │
│                                   │ │ 10 kg × ৳120 + ৳60 delivery     │   │ live total box,
│                                   │ │ Total to pay        ৳1,260      │   │ tabular; display-only —
│                                   │ └──────────────────────────────────┘   │ server recomputes
│                                   │ [      Place pre-order      ]         │ primary, full-width
│                                   │ Paid in full before harvest. If the   │ decision-point
│                                   │ harvest fails, this order shows       │ trust copy
│                                   │ Refund Pending.                         │
└───────────────────────────────────┴────────────────────────────────────────┘
```

**Purchase-panel gating states (FR-ORD-01 — reason text always visible, never a silently dead button):**

| State | Panel rendering |
|---|---|
| Logged out | Form replaced by notice + [Log in to pre-order]; login returns here (FR-AUTH-07) |
| Operator/Admin session | Notice only: "Only buyers can place orders." — no form fields |
| Sold Out (`availableKg=0`) | Form disabled; reason: "Sold out — all 2,000 kg pre-ordered." Progress full |
| Not open (dispatched/delivered/cancelled) | Form disabled; reason names the state, e.g. "Already dispatched — ordering closed." |
| Harvest date passed | Form disabled; reason: "Harvest date has passed." |
| Valid buyer | Full form as drawn; qty validated whole ≥min ≤available (inline error under qty); submit → pending ("Placing pre-order…") → gateway redirect |

**Tablet (md–lg):** single column — gallery, facts strip, panel, description; panel not sticky.
**Mobile (<md):** order = title/price → photo → progress+caption → facts grid 2-col → operator card → description → purchase panel. **[Recommendation R-6]** sticky bottom bar **[Recommendation]** optional: price + [Pre-order] jump-link to panel; if built, it must not cover toasts/focus. Qty stepper targets ≥44px.

**States:**
- *Loading:* gallery block + title/facts/panel skeletons mirroring final geometry.
- *Not found (unknown id):* global NotFoundPanel — sprout line-art, "This path hasn't been harvested", [Back to Home] (FR-BROWSE-06). No partial buy UI.
- *Error:* gallery/facts retry panel; panel shows its own inline error state, never raw API JSON.

## 6. Login & registration (`/login` P-06 · `/register` P-07 · FR-AUTH-01…08)

Registration page (P-07, refined per owner direction): desktop split-screen within a 1280px container (16px mobile → 24px ≥md → 32px ≥xl) — left branding panel (~42%, hidden <lg) with brand mark, "Grow Together. Trade Better." heading, description, three trust points and a farmer-sunrise photograph; right form panel (~58%, max 560px) with "Back to Home" (top-left), "Create your account" + supporting text, the form card (border, soft shadow, p-6 sm:p-8), and "Already have an account? Log in" → `/login`. Mobile: single column, branding panel hidden, form full width.

```
DESKTOP ≥md (centred)                     MOBILE <md (same card, page padding 16)
┌──────────────────────────────┐          ┌──────────────────────────────┐
│       [leaf mark] KrishiHaat │          │       [leaf mark] KrishiHaat │
│  Welcome back                │          │  Welcome back                │
│  Email                       │          │  Email                       │
│  [______________________]    │          │  [______________________]    │
│  Password            [Show]  │          │  Password            [Show]  │
│  [______________________]    │          │  [______________________]    │
│  [        Log in        ]    │ primary  │  [        Log in        ]    │
│  ──────── or ────────        │          │  ──────── or ────────        │
│  [G Google]  (outline btn)   │          │  [G Google]                  │
│  New here? Create account    │          │  New here? Create account    │
└──────────────────────────────┘          └──────────────────────────────┘
```

**Register field order (FR-AUTH-01, normative; + optional Profile Image per owner direction):** Full name → Email → Profile Image (optional file input, `accept="image/*"`) → Password (rules hint under field: "At least 6 characters, with one uppercase and one lowercase letter"; show/hide toggle) → Phone → District (native select, 64) → Account type radio-cards ([Buyer] [Operator]) → Farm/Group Name (revealed only when Operator selected, required then) → [Create account] primary full-width → "Already have an account? Log in" → `/login`. Google button omitted until the Google provider is configured.

**Rules shown in wireframe:** labels above inputs, errors inline under field (never toast-only); password errors name the failed rule(s); role is never a free text/select-admin option (FR-AUTH-03 — UI offers exactly Buyer/Operator); logged-in visitor hitting either page → own dashboard (FR-AUTH-08).

**States:**
- *Submitting:* primary button disabled + spinner label ("Logging in…" / "Creating account…"); Google button disabled.
- *Wrong credentials (login):* generic toast "Email or password is incorrect" — no field-level guessing (FR-AUTH-05/AC-003.2); stay on page, fields retained except password stays filled-but-flagged **[Recommendation R-7: keep email, clear password on failure — decide at build; either is acceptable if consistent]**.
- *Duplicate email (register):* error toast + inline email error (AC-001.3).
- *Success:* toast + redirect — register → own-role dashboard; login → originally requested page (return-to, allowlisted) else role dashboard (FR-AUTH-04/07).
- *Logged-in guard:* brief loading shell then redirect (never flash the form).

---

## 7. Buyer dashboard (`/dashboard/user…` · P-13…15 · FR-BDASH-01…03, FR-TRACK-01/02)

Shell per §2.2 with Buyer menu — Overview: Dashboard · Manage: My Orders, Payment History · Account: Profile.

```
OVERVIEW /dashboard/user
┌──────────────┬──────────────┬──────────────┬──────────────┐
│ Total Orders │ Active       │ Total Kg     │ Total Spent  │ 4 stat cards, gap-6;
│ 12           │ 3            │ 148 kg       │ ৳18,420      │ tabular 28px values;
│ (label above)│ confirmed+   │              │ Σ paid only  │ sub-caption under value
└──────────────┴──────────────┴──────────────┴──────────────┘
┌────────────────────────────────────────────────────────────┐
│ Recent orders                          [View all orders]   │  latest ≤5, same row
│ [img] Himsagar Mango · 10 kg · ৳1,260 · {Confirmed}{Paid}  │  anatomy as orders table;
└────────────────────────────────────────────────────────────┘  empty ⇒ welcome state
```

**Subpage templates (shared by all dashboards):**

```
TABLE PAGE (orders G payments G batches G users G transactions)
┌────────────────────────────────────────────────────────────────┐
│ Page H1                                        [primary action]│  action only if page owns one
│ Status chips: (All) Confirmed Dispatched Delivered Cancelled │  filter row; active chip =
│ Failed                                                       │  forest fill/white text;
│ ┌──────────────────────────────────────────────────────────┐ │  URL-synced, resets nothing else
│ │ TABLE (desktop): caption + scoped headers, hairlines     │ │
│ │ [img] Title/Farm │ kg │ Total │ Harvest │ {Order} {Pay}  │ │  tabular right-aligned kg/৳
│ └──────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────┘
MOBILE <md: each row → stacked white card (title, key facts 2-col, badges, actions full-width)
```

- **My Orders:** columns per FR-BDASH-02 — image, batch title, farm, kg, total, harvest date, order badge + payment badge (two chips side by side, text always). Filter chips = All + the six FR-BDASH-02 states. Row links to its batch.
- **Payment History:** crop/batch, amount, tranId (mono), method, {VALID/FAILED/CANCELLED} badge, date. Read-only — no row actions.
- **Profile (all roles, P-12):** form template (§8.2) — photo upload, name/phone/district/address (+farmName operator), email+role as read-only text rows (FR-PROF-02).

**States per template:** loading = stat-card skeleton row / table row skeletons with `aria-busy`; empty = EmptyState (§10) per filter ("No cancelled orders yet"); error = retry panel in content area, shell intact. Orders badges update from operator actions with no buyer action available (FR-TRACK-01) — there is **no** buyer-edit control anywhere in these wireframes.

## 8. Operator dashboard (`/dashboard/operator…` · P-16…19 · FR-ODASH-01/02, FR-VER-01)

Menu — Overview: Dashboard · Manage: Add Batch, My Batches · Account: Profile.

```
OVERVIEW /dashboard/operator
┌────────────────────────────────────────────────────────────────┐
│ ⚠ VERIFICATION BANNER (sand/amber-50 strip, icon+text)         │  ONLY if !isVerified:
│ "Your account is waiting for admin verification. You can     │  exact FR-VER-01 copy;
│ create batches after you are verified."  [Add Batch disabled] │  Add-Batch link disabled
├──────────────┬──────────────┬──────────────┬───────────────────┤  WITH explanation tooltip/
├ Total Batches│ Open Batches │ Kg Sold      │ Revenue (৳)      │  text under it, not hidden
├ Recent batches table (template §7) or empty state + [Add your first batch]
└────────────────────────────────────────────────────────────────┘
```

```
ADD-BATCH /dashboard/operator/add-batch  (verified only — unverified ⇒ blocked panel, no form)
┌──────────────────────────────────────────────────────────────┐
│ Operator summary strip (read-only): farm · operator · district│  from session (FR-BATCH-02)
│ Crop [select: ACTIVE crops only ▾]      Title [____________] │
│ Description [textarea_______________]   Image [upload+preview│
│ District [select ▾ 64]                  Harvest date [date,  │  min=today; server re-checks
│ Total Kg [____]  Price/kg ৳[____]       Min order kg [____]  │
│ Delivery charge ৳[____]                                    │
│                              [        Create batch        ] │ right-aligned (dashboard form)
└──────────────────────────────────────────────────────────────┘
1-col stacked <lg; 2-col field pairs ≥lg as drawn.
```

- **My Batches:** table template — image, title, crop, harvest, sold/total, price, {Status} + row actions by state: `open` → [Edit] [Mark dispatched] [Cancel batch] [View orders] [Delete]; `dispatched` → [Mark delivered] [View orders]; `delivered`/`cancelled` → [View orders] only (terminals final, BR-06). Edit reuses Add-Batch form pre-filled, open-only, with sold-kg guard hint ("300 kg already sold — total can't go below 300", BR-07). Delete/Cancel = ConfirmModal (§10) with consequence sentence (cancel ⇒ "paid orders become Refund Pending").
- **Batch buyer list (`/[id]`):** SummaryStrip 4-up (orders · kg sold · kg left · revenue) over buyer table — buyer, phone, delivery district/address, kg, amount, {order} {payment}. Read-only.

**States:** stats/table skeletons; no batches ⇒ EmptyState + [Add batch]; unverified overview keeps stats visible (zeros explained) with banner — never an error page; mutation errors toast + row refreshed from server (never optimistic status).

## 9. Admin dashboard (`/dashboard/admin…` · P-20…24 · FR-ADASH-01…06)

Menu — Overview: Dashboard · Manage: Crops, Users, Batches, Transactions · Account: Profile.

```
OVERVIEW /dashboard/admin
┌──────────────┬──────────────┬──────────────┬──────────────┐
│ Total Users  │ Operators    │ Total Batches│ Total Revenue│
│ 248          │ 31 + 4       │ 96           │ ৳4,12,300    │ Operators sub-caption:
│              │ awaiting ✓   │              │ Σ VALID only │ "4 awaiting verification"
└──────────────┴──────────────┴──────────────┴──────────────┘
┌────────────────────────────────────────────────────────────┐
│ Revenue by crop category                      [View data]  │
│ ┌──┬──┐                                                    │
│ │██│██│  bars: forest (primary series) + harvest (series 2)│  labelled axes; [View data]
│ │██│██│  category labels under bars                        │  toggles accessible data table
│ └──┴──┘                                                    │  (same values, caption+headers)
└────────────────────────────────────────────────────────────┘
┌────────────────────────────────────────────────────────────┐
│ Recent transactions (template §7, read-only, ≤5 rows)      │
└────────────────────────────────────────────────────────────┘
```

- **Chart decision:** PRD FR-ADASH-02 allows any aggregation chart; PAGE-INVENTORY commits to revenue-by-category. **[Recommendation R-8]** vertical bars (discrete categories) — a line would imply time-series. Data-table fallback is mandatory (a11y), not optional polish.
- **Crops:** table (image, name, category, season, {Active/Inactive}) + [Add crop]; Add/Edit = modal or page form (COMPONENT-PLAN allows either — **[Recommendation R-9: modal for create/edit ≤240px height forms]**); row actions [Edit] [Deactivate/Activate] [Delete] — delete of in-use crop ⇒ error toast explaining deactivate instead (BR-09), crop form shows duplicate-name inline error.
- **Users:** role filter chips (All/User/Operator/Admin) + table (photo, name, email, {Role}, district, joined, verification state). Operator rows: [Verify]/[Unverify] toggle behind ConfirmModal; verified shows shield + "Verified" text. Unverify copy must not promise effects on existing batches (open edge OD-3 — see §12).
- **Batches:** read-only table (operator, crop, harvest, sold/total, status) + status filter. **No** edit/action affordances (FR-ADASH-05).
- **Transactions:** headline card "Total valid revenue ৳…" above table (tranId mono, buyer, operator, crop, amount, method, {status}, date) + status filter (FR-ADASH-06).

**States:** card/chart skeletons; empty chart ⇒ zero-state panel ("No valid payments yet — revenue appears after the first confirmed payment") with flat axes, never a blank card; table errors retry in place; verify/unverify pending disables that row's toggle.

---

## 10. Shared state templates (every data page uses these — DESIGN-DIRECTION §17–§20)

```
LOADING (skeleton mirrors final geometry, sand blocks, pulse; static under reduced-motion)
  list/grid page → card skeletons in same grid      table page → header + row skeletons
  detail page  → gallery + facts + panel skeletons  form page  → field-row skeletons
  wrapper carries aria-busy; spinner ONLY inside buttons/transient panels, never page-sole

EMPTY (centred, icon in brand-100 circle + statement + ONE action; never error-red)
  "No open harvests match — try clearing filters" [Clear filters]   (listing)
  "No orders yet" [Browse harvests] · "No payments yet" · "No batches yet" [Add batch]
  "No transactions match this status" (no action — informational)

ERROR (inline panel + [Retry]; toast supplements, never replaces)
  section-level: panel replaces only that section's content, shell/header/filters stay
  page-level: NotFoundPanel ("This path hasn't been harvested" + [Back to Home])
  forbidden (wrong role in dashboard): panel inside shell — "This area belongs to
    {role}s" + [Go to my dashboard]; logged-out ⇒ /login instead (never both)

CONFIRM MODAL (440px centred, overlay ink/50, focus-trapped, Esc cancels, focus returns)
  Title + one consequence sentence + [Cancel ghost] [Confirm]
  Confirm is danger-toned for: batch delete, batch cancel ("paid orders become
  Refund Pending"), crop delete attempt. Primary-toned for verify/unverify.

TOASTS (sonner; no browser alerts anywhere — FR-X-04)
  success/error/danger accent icon on white surface, one per outcome, deduped on retry
  [Recommendation R-10: position bottom-right desktop / top-centre mobile per DESIGN §20 —
  still open; pick one and keep it system-wide]
```

## 11. Responsive summary matrix

| Surface | ≥1280 / ≥lg desktop | md–lg tablet | <md mobile |
|---|---|---|---|
| Public grid | 12-col basis, batch grid 3 cols | batch grid 2 cols | 1 col, full-width cards |
| Hero | text 6/12 + photo 6/12 | stacked, photo 16/10 **[R-3]** | stacked, photo 4/3, CTAs full-width |
| Listing filters | one row (4 controls) | wraps 2×2 | search row + [Filters] panel + sort **[R-4]** |
| Details | gallery 7/12 + sticky panel 5/12 | stacked, panel after facts | stacked; optional sticky CTA bar **[R-6]** |
| Tables (all dashboards) | full table | table (pin first col **[R-11]** if squeezed) | stacked cards per row |
| Dashboard shell | sidebar 264 + topbar | sidebar off-canvas <lg | off-canvas + topbar hamburger |
| Auth | centred 440 card | centred 440 card | same card, 16px page padding |
| Touch | — | ≥44px targets everywhere interactive (all breakpoints) | ≥44px, qty steppers included |

## 12. Missing design decisions & recommendations (separate register — NOT requirements)

Found while wireframing; each needs an owner/build decision. Recommendations are mine, labelled, and must not be quoted as PRD/assignment requirements.

| # | Open decision | Recommendation | Why / impact |
|---|---|---|---|
| R-1 | Grid model never stated (only containers/gaps) | 12-col ≥lg / 4-col <md, 24px gutters | Gives implementers one placement grammar; counts in §3–§9 already conform |
| R-2 | Button heights beyond 44px min | Default 44px, large 48px (hero/purchase panels) | Purchase CTA is the money moment; hierarchy without new colours |
| R-3 | Hero photo aspect unstated (cards are 4/3) | 4/3 desktop frame, 16/10 tablet stack, 4/3 mobile | Prevents CLS/cropping surprises across the one breakpoint flip |
| R-4 | Mobile filter pattern left open in PAGE-INVENTORY P-03 ("sticky **[Rec]**") | Search row + collapsible Filters panel + sort | Sticky bars eat vertical space for 9 results; panel keeps URL-param model intact |
| R-5 | Details breadcrumb unspecified | "Harvest Batches / {batch title}" under navbar | Cheap wayfinding back to filtered listing; no data needed |
| R-6 | Sticky mobile buy bar on details (DESIGN §10 optional) | Build only after core details pass; must yield to toasts/modals | Conversion aid, but risks covering the live-total box it promotes |
| R-7 | Failed-login field retention unspecified | Keep email, clear password | Standard, reduces retype + credential-guessing surface; consistency is the requirement |
| R-8 | Admin chart type unspecified (FR-ADASH-02 "e.g.") | Vertical bars, revenue by category | Categories are discrete; line implies time. Data-table toggle already mandatory |
| R-9 | Crop form: modal *or* page (COMPONENT-PLAN allows both) | Modal add/edit, page only if fields grow | Keeps table context; avoids a 6th route pattern |
| R-10 | Toast position still **[Recommendation]** in DESIGN §20 | bottom-right ≥md / top-centre <md | One decision, system-wide; avoids toasts colliding with sticky mobile CTA (R-6) |
| R-11 | Tablet table behaviour between md–lg unstated | Full table ≥md (pin key column only if a page overflows) | Card-transform is mandated <md; md tables with 44px-safe rows fit ≥768 for our column counts |
| R-12 | Unverify-operator UI copy (edge OD-3 open in AUTHORIZATION/PRD §8.3) | Confirm modal says only "The operator will no longer be able to create or change batches." — promise nothing about existing batches | Avoids encoding an unconfirmed business rule into UI copy |

**Conflicts found against source docs (flagged, not silently resolved):**
- PRD FR-BROWSE-01 specifies hero CTAs only; the hero **search** and verified-operator section come from the v1.1 owner direction (DESIGN-DIRECTION §27 C8/C9) — retained here, traced, not PRD-derived.
- PRD §1 records native-driver as owner-decided while ADR-002 remains *Proposed*; no wireframe depends on it, noted for completeness.
- PAGE-INVENTORY P-14 filter chips say "All + 6"; PRD FR-BDASH-02 lists exactly All/Confirmed/Dispatched/Delivered/Cancelled/Failed — wireframe §7 follows the PRD list (pending orders surface via All).

*Companions: `DESIGN-DIRECTION.md` (normative tokens/rules), `PAGE-INVENTORY.md` (routes/data/states), `COMPONENT-PLAN.md` (component contracts). If this file and DESIGN-DIRECTION disagree, DESIGN-DIRECTION wins and the drift should be flagged.*




