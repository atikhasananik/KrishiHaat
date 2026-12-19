# ADR-008: Lenis Smooth Scrolling + GSAP ScrollTrigger as the Scroll Layer

## Status

**Accepted** (owner-directed 19 Dec 2026: premium smooth scrolling across the frontend, installed via `lenis` + `gsap`)

| Field | Value |
|---|---|
| Status | **Accepted** (owner-directed 19 Dec 2026; page-transition addendum removed per owner decision) |
| Date | 19 Dec 2026 |
| Amends | PROJECT-CONTEXT §2 stack line (Motion remains the component-motion library); DESIGN-DIRECTION §22 (scroll-layer exception, register C38) |

## Context

The mandated stack carries Motion (`motion/react`) for component/UI animation, and DESIGN §22 restricts motion to purpose-bound, ≤600ms effects. The owner requested premium smooth scrolling site-wide with scroll-based reveals, via the official Lenis + GSAP integration. Constraints from the existing app: sticky navbar, nested scrollers (Krishi AI chat lists, dashboard sidebar, dialogs/sheets), anchor navigation with a 64px sticky offset, App Router route changes with back/forward restoration, and reduced-motion obligations (WCAG). A proposed page-transition curtain overlay was removed per owner direction — only the scroll layer remains.

## Decision

1. **Scroll layer only.** `SmoothScrollProvider` (root layout, mounted once) owns the single Lenis instance, drives it from GSAP’s ticker, syncs `ScrollTrigger.update`, and registers the plugin once. Motion (`motion/react`) remains responsible for hero, card hover, modal/toast, and existing `whileInView` reveals — GSAP does **not** replace them.
2. **Reduced motion wins.** Under `prefers-reduced-motion` neither Lenis nor ScrollTrigger reveals initialise; content shows in final state with native scrolling.
3. **Native-position scrolling.** Default window wrapper (no transform), `syncTouch` off (native touch stays native), `anchors: {offset: -64}` for the sticky navbar. Route changes reset to top except popstate (back/forward keeps browser-restored position); `ScrollTrigger.refresh()` after navigation.
4. **Nested scrollers opt out** via `data-lenis-prevent` (chat lists, history, dashboard sidebar, shared Dialog/Sheet/AlertDialog popups).
5. **Reveals stay inside the §22 budget:** the reusable `GsapReveal` animates opacity + ≤16px translate over 0.5s, `once: true`, transforms cleared afterwards (sticky descendants unaffected). Applied only where Motion doesn’t already animate the content (open-harvest grid, batch-details image/about blocks at adoption); never on dashboards or inside the chat shell.
6. **No route-change overlays:** curtain/full-screen page transitions were removed per owner direction; navigation is instantaneous apart from Lenis scroll reset.

## Alternatives Considered

| Alternative | Why rejected |
|---|---|
| Replace all Motion reveals with GSAP | Churns working, spec-compliant motion (hero slider C13/C15, card stagger C11) for no user benefit; double systems only where they already work |
| CSS `scroll-behavior: smooth` only | Anchor-only smoothness; no scroll-sync or reveal infrastructure, and it animates programmatic jumps undesirably |
| Lenis `autoRaf` loop | Duplicates rAF against GSAP’s ticker; the documented GSAP-ticker pattern is the supported sync path with ScrollTrigger |
| Full-screen route-transition curtain | Removed per owner direction — not preferred |

## Consequences

- Whole-site window scrolling is smoothed on desktop (wheel/trackpad); touch remains native. Bundle grows by the `lenis` + `gsap` page chunk (root-provider imports, route-shared).
- Any **new** nested `overflow-auto` region must carry `data-lenis-prevent` or wheel events will be captured by Lenis.
- Dialog scroll-lock relies on Base UI’s native `overflow:hidden`; Lenis (native-position) resyncs on close — verified against Sheet/Dialog flows at adoption.
- Reverting is one provider removal (plus `data-lenis-prevent` attributes becoming inert); Motion reveals are untouched either way.
