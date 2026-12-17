# Competitor & Product Experience Research — KrishiHaat

> **Role context:** Senior Product Researcher / UX Analyst deliverable, discovery phase only. Nothing here is implemented, and **no competitor design is to be copied** (assignment rule); patterns are referenced at the *concept* level only.
> **Evidence labelling used throughout:** ✅ **[Observed–direct]** = page fetched and read during this research · 🔎 **[Observed–search]** = search-index snippet of the site's own pages · 🚫 **[Not accessed]** = not inspected (login/payment-gated or fetch failed) — no claims are made about these · 💡 **[Recommendation]** = our inference for KrishiHaat, not a competitor fact.
> **Research date:** 17 Dec 2026. Prices, counts and claims below are as displayed on that date and will drift.

---

## 1. Research Methodology

**Questions asked** (from the task): navigation/IA, homepage structure, product presentation, search/filtering, product details, trust/transparency, checkout, mobile responsiveness, visual design, buyer experience — for farm-to-consumer/grocery platforms, starting with the three the assignment names as inspiration: **Chaldal**, **Khaas Food**, **LocalHarvest**.

**Method:**

1. Fetched each homepage directly (`webfetch`, markdown/text) — Chaldal ✅, Khaas Food ✅, LocalHarvest ❌ (server timeout, retried ×3 incl. different formats).
2. Deepened the two accessible sites with one listing/detail page each: Khaas Food product listing (`/products`) + a pre-order product page (`/product/khejur-rosh`) ✅; Chaldal category page (`/fruits-vegetables`) — partially rendered text only ⚠️.
3. For LocalHarvest, used search-index excerpts of its own indexed pages (`/`, `/csa`, `/about.jsp`, `/farms`, `/locations`, help centre) 🔎 — clearly labelled, never presented as direct inspection.
4. **No accounts were created, no carts checked out, no payments attempted** on any site 🚫. Checkout *mechanics* are therefore assessed only from what is publicly visible (badges, FAQ policy text, cart chrome), and mobile assessment is limited to structure cues in the fetched markup — no device testing was performed.
5. Dynamic/JS-rendered content may not appear in fetched text (e.g. Chaldal's category page returned mostly header/navigation text; Khaas "Related products: Loading…"). Gaps are marked rather than filled by guessing.

**Scope guardrail:** findings are filtered through KrishiHaat's *assignment* scope (pre-order of harvest batches in kg, paid upfront via SSLCommerz, delivered after harvest — `ASSIGNMENT-ANALYSIS.md`, `PRODUCT-VISION.md` §9–10). Patterns that require warehouses, instant delivery, loyalty programmes or physical outlets are marked **irrelevant to initial scope** even when competently executed by competitors.

---

## 2. Competitor Overview

### 2.1 Chaldal — Bangladesh online grocery (warehouse model)

✅ **[Observed–direct]** Homepage (`chaldal.com/`, fetched 17 Dec 2026):

- **Model:** centralised online grocery ("Grocery Delivered at your Doorstep", "+15000 products to shop from", "Pay **after** receiving products", "delivery within **1 hour**" banner claims; footer stats: "26 warehouses all over Bangladesh", "5 million orders have been delivered", "100,000 families are being served", "340 million Taka customer savings").
- **Chrome/IA:** logo, city selector ("Dhaka — Use my current Location / Change City", currently delivering in Dhaka, Chattogram, Jashore), **EN/বাং** language toggle, Login, cart with item count + shipping fee (৳59 shown), left category menu (Popular, Flash Sales, Food, Cleaning Supplies, Home & Kitchen, Fashion & Lifestyle, Baby Care, Personal Care, Stationery, Pet Care, Toys & Sports, Beauty, Health, Vehicle Essentials, New Arrival) plus Coupons/Offers/Favourites, **Egg Club** loyalty (points, discounts), Safety Center, Premium Care, Help/complaints.
- **Homepage merchandising:** value-prop strip (15,000+ products · pay after receiving · 1-hour delivery · money-saving offers) → **Popular Categories** tiles (Fruits & Vegetables, Meat & Fish, Cooking, Beverages, …) → brand strip (Pran, Reckitt, Nestlé, Unilever…) → "Shop & Get More" (points, Deal of the Day, Premium Care) → app download (5% first-order app offer) → scale stats → **FAQ** (delivery fee table by city/order value, delivery hours 7:30am–11pm, refund policy — 7 days unopened/packaged, **1 day perishables** — pricing promise, service areas) → corporate/career blocks → footer (About/Team/Privacy/Terms, Contact, payment-method icons incl. bKash, app badges).
- **Category page** (`/fruits-vegetables`) ⚠️: fetched text contained header/nav and breadcrumb ("Food › Fruits & Vegetables › Fresh Vegetables/Fresh Fruits") but product cards did not render in text extraction — listing layout **not reliably observed** 🚫.

**Relevance to KrishiHaat:** the mainstream BD expectation-setter (fast, pay-on-delivery, huge non-food catalogue) — and therefore the *contrast case*: almost everything about its promise (instant, stocked, pay-later) is the inverse of a harvest pre-order.

### 2.2 Khaas Food — Bangladesh "pure & natural" traceable food e-commerce

✅ **[Observed–direct]** Homepage + `/products` + `/product/khejur-rosh` (fetched 17 Dec 2026):

- **Model:** curated natural/park food store with strong Bangla flavour (bilingual product names, e.g. "Khejur Gur (Patali)", "Chinigura Rice"). Delivery note on product page: *"Currently, we deliver only within Dhaka City."*
- **Chrome/IA:** logo, search icon, Login/Register, cart (0), Google Play badge; nav = Shop By Category + Offers, Products, Corporate, Distributor, Franchisee, Outlets, **Impact Stories**, Halal Investment, Blog. Category tiles: All Products, **Seasonal Collection**, Poultry & Meat, Rice/Pulse/Grains, Honey, Combo Offer, Spices, Oil, Tea/Snacks/Drinks, Super Foods, Sweeteners & Dairy, Dry Fish, Pickles & Chutney, Nuts & Dates.
- **Homepage merchandising:** hero/promo banner carousels (honey, seasonal, dairy, rice…) → seasonal feature section (শীতের মিষ্টি আয়োজন) with prices + size variants (500 gm/1 kg) and a **"Pre-order"** badge on Khejur Rosh → 🔥 **Best Selling Items** rail → **Explore Categories** (Natural Honey, Seasonal Collections, Powdered Spices, Beef & Mutton, Rice, Cooking Oil…) → **New Arrival** rail (with strikethrough combo discounts, e.g. ৳4,900 → ৳3,920) → app promo (App Store "coming soon", QR) → sticky bottom bar (Home/Offer/My Orders) + Bangla chat/complaint links.
- **Listing page** (`/products`): breadcrumb, left category list, **"161 items found"**, **Sort by: Popular**, cards with image, name, ৳ price, variant sizes; one card carries the **Pre-order** badge.
- **Product page** (`/product/khejur-rosh`): breadcrumbs, image gallery, title, ৳190 with 500 ml/1 ltr variants, **social proof ("29 people ordered this so far")**, **"Pre-Order Available — Available on 18 Dec 2026"**, Add to Cart / Wishlist / Share, tabs (Highlights / Details / Reviews) — but *"No highlights available"*, **0 Reviews**, and *"Currently, we deliver only within Dhaka City"*.
- **Trust signals observed:** "Pure & Natural" positioning (`/products` title), Impact Stories section, Halal Investment page, named sourcing vocabulary ("Sundarban Liquid Gold Honey", district/origin-named products) — claims are brand-asserted; no third-party certification marks were visible in fetched text.

**Relevance to KrishiHaat:** closest cousin — BD, farm-sourced, seasonal, *actually uses pre-order* for some items. Proof that Bangladeshi buyers already encounter "Pre-order + future availability date" language; also a cautionary example of thin product storytelling (empty Highlights, 0 reviews).

### 2.3 LocalHarvest — USA local-food directory + CSA ecosystem

🚫 **Direct fetch failed** (homepage timed out on three attempts, 17 Dec 2026). The following is 🔎 **[Observed–search]** from search-index excerpts of localharvest.org pages (home, `/csa`, `/farms`, `/organic-farms`, `/locations`, `/about.jsp`, help centre) — treat as *indexed-page evidence*, not hands-on inspection:

- **Model:** a **directory/community**, not a checkout storefront. *"LocalHarvest connects people looking for good food with the farmers who produce it."* Its National Directory lists farms, farmers' markets, restaurants and grocers (figures vary by page/date in excerpts: "over 40,000" on About, "over 4,000 CSA farms"); each farm/shop links out to its own selling channel (e.g. CSAware stores). A companion product, **CSAware**, provides CSA management/e-commerce SaaS.
- **IA/nav:** Home, **CSA**, **Farms**, **Farmers' Markets**, Events, Store, Gallery; a **location picker** ("Set your location", by city/state) with an embedded map; listing-type switcher (Farms / Farmers Markets / U-Pick / Farm Stands / Wholesale / Restaurants / Groceries / Others / CSA / Shop / Photo Albums / Events / Products); account create/login; a mobile-menu hook (`#ltn__utilize-mobile-menu`) is present in indexed markup.
- **Homepage structure (indexed):** location/map block → **Featured Members** (farm name + town/state + reviews link) → **Farmers' Markets** features → "From your Local Farmers" store/gallery teasers → Quick Links footer (Home, Local Food Near You, Events Calendar, CSAware).
- **Discovery/search:** location-first results ("CSA near Sacramento, ca", "Local Food matching your search near Santa Clara, CA") listing farms with: name, badges (**Certified Organic**, **EBT/SNAP**, Supporter), location link, short narrative description ("105-acre organic farm in the Sacramento Valley…"), a `[more]` expansion to the farm profile, sometimes a **Shop** outbound link. Browse-by-type and browse-by-state indexes (50 states) also exist.
- **Education layer:** a long-form CSA explainer page — concept ("farmer offers shares; consumer pays early, receives a weekly box through the season"), farmer advantages ("receive payment early… helps with cash flow", marketing before harvest), consumer advantages ("ultra-fresh", knowing the farmer), plus expectation-management content ("tips", "questions to ask a farmer", shared-risk discussion).

**Relevance to KrishiHaat:** the *conceptual* ancestor of the pre-order model — pay-early/farm-direct is its founding story — but as a product it is a directory + content hub with checkout delegated elsewhere. Useful for trust/education patterns; actively *not* a model for KrishiHaat's transactional flow.

---

## 3. Comparison Table

Legend: ✅ observed–direct · 🔎 observed–search · 🚫 not accessed · 💡 KrishiHaat implication (recommendation). "—" = not applicable by model.

| Dimension | Chaldal (BD grocery) | Khaas Food (BD natural food) | LocalHarvest (US directory) | 💡 Implication for KrishiHaat |
|---|---|---|---|---|
| **Business model** | Warehouse-stocked grocery, instant delivery, pay-after-receipt ✅ | Curated own-catalogue food; some pre-order items ✅ | Directory + CSA education; selling happens on farms' own channels 🔎 | KrishiHaat is neither: multi-operator **pre-order batches**, paid upfront, delivered post-harvest (assignment). Must *teach* this difference. |
| **Navigation / IA** | Category mega-menu + city selector + loyalty/help cluster ✅ | Category tiles + Corporate/Distributor/Franchisee/Outlets + Impact Stories/Blog ✅ | Type-based nav (CSA/Farms/Markets/Events/Store/Gallery) + location-first 🔎 | Keep assignment nav minimal (Home, Batches, AI Assistant, About); borrow *location* idea as district filter; skip corporate/franchise IA. |
| **Homepage structure** | Value-prop strip → category tiles → brands → deals/loyalty → app → stats → FAQ ✅ | Banners → seasonal rail → best-sellers → categories → new arrivals → app ✅ | Map/location → featured farms/markets → store teasers 🔎 | Assignment hero + 6 latest open batches + How-It-Works + 1 original section maps well; add a *pre-order explainer* (LocalHarvest-style education) into How-It-Works/About. |
| **Product presentation** | Category tiles; product cards 🚫 (didn't render) | Image + name + ৳ price + size variants; discount strikethroughs ✅ | Farm cards: badges, locale, narrative blurb 🔎 | Assignment card (image, title, crop, district, harvest date, price/kg, available kg, farm) is richer than grocery cards — keep fields, uniform heights. |
| **Search & filtering** | Header search implied by chrome; behaviour 🚫 | Search icon; listing: category list + "161 items found" + Sort by Popular ✅ | Location + type search, geo results, state browse 🔎 | Challenge 1 requires server search (title/crop) + category/district filters + price/date sort — Khaas's count+sort pattern and LocalHarvest's location-first both validate the design. |
| **Product details** | 🚫 | Gallery, variants, price, "29 people ordered", **Pre-Order Available + date**, tabs Highlights/Details/Reviews (empty in sample) ✅ | Farm profiles: acreage/practices narrative, certifications, reviews links 🔎 | Details page must carry batch progress (sold/total), operator summary, harvest date — *more* transactional than both. Avoid Khaas's empty-tab failure: every shown section must have content or be omitted. |
| **Trust & transparency** | Safety Center, FAQ refund/delivery policy, payment icons, scale stats ✅ | "Pure & Natural", Impact Stories, origin-named products, Halal page ✅ (brand-asserted) | Verified-ish badges (Certified Organic), reviews, grassroots member-maintained listings 🔎 | KrishiHaat's structural trust = **Admin-verified operators** + farm identity on every batch + payment/status transparency. Show, don't just claim. |
| **Checkout experience** | CB/“pay after receiving” promised on homepage; actual flow 🚫 | Add-to-Cart visible; checkout flow 🚫 | No unified checkout — outbound "Shop" links 🔎 | KrishiHaat checkout = single-batch pre-order form + SSLCommerz redirect (assignment). The live-price-summary + reason-gated button must carry the trust load a cart normally does. |
| **Mobile responsiveness** | App-push + mobile web implied; device test 🚫 | Sticky bottom nav (Home/Offer/My Orders), app promo ✅; breakpoints 🚫 | Mobile-menu hook in markup 🔎; breakpoints 🚫 | No competitor verdicts possible from fetch alone. KrishiHaat spec: 3/2/1 card grid, hamburger, collapsible dashboard sidebar — test on real viewports (see TEST-PLAN). |
| **Visual design** | Dense e-commerce grid, icon-heavy category menu ✅ (from text/markup only — no colour/type assessment) | Banner-led, category-illustrated, Bangla/English mix ✅ | Text-dominant, legacy directory styling 🔎 | Fetch-based research cannot judge colour/typography reliably — do not copy palettes. KrishiHaat needs its own identity (§5.3). |
| **Buyer experience (arc)** | Commodity speed: browse → cart → 1-hr delivery → pay after | Discovery/seasonal story → variants → pre-order with a future date → Dhaka-only delivery | Learn CSA → find farm near you → read profile/reviews → leave to farm's shop | KrishiHaat arc is *commitment-shaped*: discover a future harvest → trust the farm → **prepay** → wait → track to delivery. Every screen must answer "what am I buying, from whom, when, and what if it fails?" |

---

## 4. Observed Design Patterns (concept-level, do not copy execution)

1. **Value proposition above the fold** — Chaldal's 4-up strip ("15,000+ products · pay after receiving · 1 hour · save money") ✅. *Pattern:* state the deal in one glanceable line. *KrishiHaat adaptation:* hero headline + sub + dual CTA (Browse Harvests / Sell Your Harvest) per assignment; the "deal" is *pre-order straight from the farmer*, explicitly *not* instant.
2. **Seasonality as merchandising** — Khaas's Seasonal Collection + winter-sweets feature ✅. *Pattern:* organise demand around seasons. *KrishiHaat:* harvest date is the organising axis — "harvests closing soon / open this month" framing on Home & `/batches` sort reinforces it.
3. **Pre-order badge + availability date** — Khaas: "Pre-Order Available — Available on 18 Dec 2026" on the product page ✅. *Pattern:* future-availability must be explicit, dated, and adjacent to price/action. *KrishiHaat:* harvest date belongs on the card, details, *and* the pre-order form summary (assignment already mandates most of this) — never buried.
4. **Social proof tied to the specific item** — Khaas: "29 people ordered this so far" ✅; LocalHarvest: per-farm review links 🔎. *Pattern:* proof at the decision point, not just site-level stats. *KrishiHaat:* assignment data supports honest variants — kg sold/total progress bar, orders count per batch (operator view); buyer counts/proof only if derived from real order data (never fabricated).
5. **Variant/price clarity** — Khaas cards show ৳ price with size options (500 gm / 1 kg) ✅. *KrishiHaat contrast:* quantity is free-form kg (≥ min order), so clarity comes from the **live price summary** (`kg × pricePerKg + delivery = total`) — the assignment's answer to the same anxiety.
6. **Location-first entry** — Chaldal city selector ✅; LocalHarvest "Set your location" + geo results 🔎. *Pattern:* local relevance before catalogue. *KrishiHaat:* district is a filter + displayed farm attribute (assignment Challenges), not a gate — delivery is nationwide-by-address, so district must never imply Dhaka-only availability (contrast Khaas's Dhaka-only caveat ✅).
7. **Trust infrastructure as pages** — Chaldal Safety Center + FAQ policy tables ✅; Khaas Impact Stories ✅; LocalHarvest CSA "questions to ask a farmer" 🔎. *Pattern:* put the policies/education where doubt occurs. *KrishiHaat:* How-It-Works (4 steps) + About must plainly cover: pay-before-harvest, dispatch→delivery tracking, and harvest-failure ⇒ Refund Pending. (Payout mechanics are unspecified — Assumption A4 — so copy must not over-promise.)
8. **Count + sort transparency on listings** — Khaas: "161 items found", "Sort by: Popular" ✅. *KrishiHaat:* Challenge 1+3 already require search/filter/sort + total-count pagination; showing "N batches" beside controls is consistent, original execution.
9. **Story/impact content** — Khaas Impact Stories ✅; LocalHarvest farm narratives (acreage, practices) 🔎. *Pattern:* origin stories sell provenance. *KrishiHaat:* operator/farmName/district is on every batch; the assignment's optional "Extra Section 2" (Why Buy From Farmers / Top Districts / testimonials) is the sanctioned home for this — using real seeded data, not stock copy presented as fact.
10. **Explicit expectation-setting for the model** — LocalHarvest's CSA explainer dwells on shared risk and member expectations 🔎. *Pattern:* pre-order models fail on surprise. *KrishiHaat:* copy at order time must say what prepaying before harvest means, when delivery follows, and what cancellation/refund-pending means — before the SSLCommerz redirect, not after.

### Weaknesses / gaps observed (opportunities, not criticisms of execution effort)

- Khaas's flagship pre-order sample had **empty Highlights and 0 Reviews** ✅ — trust copy slots that render empty actively hurt. KrishiHaat rule: no empty trust sections.
- Chaldal's model (pay-after, 1-hour) is **structurally incompatible** with pre-harvest financing; buyers trained by it will need the difference taught (pattern 10) 💡.
- LocalHarvest delegates the transaction off-platform 🔎 — discovery without commitment. KrishiHaat keeps discovery→payment in one flow; its risk is the opposite (asking for prepayment early), hence patterns 3–5 and 10.
- None of the three surfaces, in the pages observable here, a **live remaining-stock progress** mechanic ✅🔎 — grocery stock is either instant or opaque. *This is KrishiHaat's clearest UX whitespace* (see §5.3).

---

## 5. Opportunities for KrishiHaat

### 5.1 Useful patterns to adopt (concept-level)

From §4: value-prop hero; seasonal/harvest-date framing; dated pre-order labelling everywhere money is mentioned; item-level honest proof (progress, kg sold); count+sort transparency; policy/education placed at decision points; farm-story content sourced from real operator data.

### 5.2 Features irrelevant to initial scope (from competitors — do not adopt)

Chaldal: 1-hour delivery promise, pay-after-delivery, warehouse model, Egg Club-style loyalty points, flash sales/coupons, ~15 non-food categories, pharmacy/corporate verticals, native-app discounting. Khaas: franchise/distributor/outlet programmes, halal-investment page, combo bundles, multi-variant pack retail, Dhaka-only fulfilment constraint, chat-complaint widget as a core channel. LocalHarvest: public directory of *non-transacting* listings, events calendar, photo galleries, U-pick/farm-stand types, state-by-state browse, CSA subscription shares (KrishiHaat sells kg per batch, not season shares). None of these appear in the assignment's mandatory scope (`PRODUCT-VISION.md` §10) 💡.

### 5.3 Opportunities for a distinctive identity

1. **"Harvest progress" as the signature component.** A sold/total-kg progress bar + harvest-date countdown-into-copy ("Harvests 10 June · orders close then") is native to KrishiHaat's data, absent from grocery UX, and doubles as honest scarcity without fake urgency 💡.
2. **Farm identity on the card, not in a footer.** Verified-operator farm name + district on every batch card (assignment-mandated fields) — the anti-middleman promise made *visible per item*, unlike Chaldal's brand strip or Khaas's catalogue anonymity 💡.
3. **Radical price anatomy.** Showing `kg × price/kg + delivery = total` live, and on the order, makes KrishiHaat feel more transparent than both BD competitors' cart totals (whose delivery fees surface via tables/banners) 💡.
4. **Failure honesty.** A plain-English "if this harvest fails, your order becomes Refund Pending" line (assignment's actual state) is more trust-building than competitors' generic refund FAQs — provided payout copy stays within Assumption A4 limits 💡.
5. **AI assistant grounded in live batches** (assignment-mandated AI): "mango for Dhaka this month" → real open batches is a discovery experience none of the three observable sites offers in this form 💡.

---

## 6. Recommended Product Experience (💡 recommendations — subject to design phase)

Grounded in the assignment's mandated screens; competitor patterns above inform *how*, never *what* (what is fixed by the brief):

- **Home:** hero states the prepay-before-harvest deal in one line (pattern 1), CTAs per assignment; 6 latest open batches with progress bars + harvest dates (pattern 3/§5.3-1); How-It-Works expanded with one honest failure/refund-pending step (pattern 7/10); Extra Section 2 = real farm/district stories from seeded data (pattern 9).
- **`/batches`:** assignment grid + Challenge controls; result count near controls (pattern 8); district/category filters labelled as *farm* attributes; Sold Out state = progress-full + disabled action with reason (assignment).
- **Batch details:** gallery + mandated fields + progress; operator summary card (farm, name, district) as the trust anchor; pre-order form *on the details flow* carrying live total (pattern 5) and the harvest-failure line (pattern 10) before payment.
- **Payment:** SSLCommerz redirect is out-of-our-UI (assignment); own the before/after edges — summary-then-redirect, and success/fail/cancel pages that restate batch, kg, amount, tranId and next step (tracking), including the oversell "sold out, refund pending" variant (Challenge 4).
- **Dashboards:** status-badge colour language shared across buyer/operator/admin (assignment); operator buyer-list doubles as fulfilment worklist (pattern: LocalHarvest's farm-profile utility, adapted); admin surfaces pending-verification count + VALID-revenue reconciliation (trust infrastructure, pattern 7).
- **Mobile:** assignment breakpoints (3/2/1 grid, hamburger, collapsible sidebar) are the spec; competitors offer no verified benchmark from this research (all 🚫) — validate with real-device/responsive testing in the testing phase, and prioritise the order form + progress bar legibility on small screens 💡.
- **Visual identity:** warm farm-market palette + one consistent heading/button system (assignment UI rules); explicitly *not* Chaldal's dense promo-grid, Khaas's banner-carousel, or LocalHarvest's legacy directory look — the whitespace KrishiHaat owns is "calm, traceable, kg-true" 💡.

---

## 7. Research Sources & Dates

| # | Source | URL | Accessed | Method / result |
|---|---|---|---|---|
| S1 | Chaldal homepage | https://chaldal.com/ | 17 Dec 2026 | `webfetch` markdown — full text retrieved ✅ |
| S2 | Chaldal category page | https://chaldal.com/fruits-vegetables | 17 Dec 2026 | `webfetch` text — header/breadcrumb only; cards did not render ⚠️ |
| S3 | Khaas Food homepage | https://www.khaasfood.com/ | 17 Dec 2026 | `webfetch` markdown — full text retrieved ✅ |
| S4 | Khaas Food listing | https://www.khaasfood.com/products | 17 Dec 2026 | `webfetch` text — 161 items, sort control ✅ |
| S5 | Khaas Food pre-order product | https://www.khaasfood.com/product/khejur-rosh | 17 Dec 2026 | `webfetch` markdown — pre-order badge/date, empty Highlights, 0 reviews ✅ |
| S6 | LocalHarvest homepage (direct) | https://www.localharvest.org/ | 17 Dec 2026 | `webfetch` ×3 (markdown/text) — **timeout, not retrieved** 🚫 |
| S7 | LocalHarvest indexed pages | https://www.localharvest.org/ · /csa · /about.jsp · /farms · /organic-farms · /locations (via search excerpts) | 17 Dec 2026 | `websearch` result excerpts of the site's own pages 🔎 — nav, location/map, featured members, CSA explainer, directory claims |

**Not accessed by any method:** competitor login/registration flows, carts-to-checkout completion, payment pages, order-tracking dashboards, native apps, and any page behind interaction — no claims are made about them. Colour, typography and pixel-level layout were not assessed (text/markup fetches cannot support those judgements); visual-design rows in §3 reflect structure and merchandising only.

**Consistency check:** recommendations in §5–§6 introduce no features beyond the assignment (no loyalty, cart, instant delivery, subscriptions, or directory listings); every recommended element maps to a mandated screen/field in `ASSIGNMENT-ANALYSIS.md` §6 or a Challenge in §19.2. Competitor-derived ideas that conflict with the brief (pay-after-delivery, Dhaka-only delivery, off-platform checkout) are documented as contrasts, not adopted.
