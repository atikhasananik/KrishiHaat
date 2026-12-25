# ADR-018: Cookie-Based Internationalization (next-intl)

## Status

**Accepted — explicitly owner-approved**

| Field | Value |
|---|---|
| Status | Accepted |
| Scope | English/Bengali UI localization |
| Related | ADR-003 (Better Auth + JWT), ADR-014 (same-origin production auth) |

## Context

The owner requested English/Bengali switching for the whole frontend
without losing the current page, without restructuring routes, and
without breaking authentication or the auth proxy in `src/proxy.ts`.
An ADR is required because this introduces a new dependency
(`next-intl`) and a new `messages/` translation surface.

## Decision

- Use **next-intl (4.x, Next 16 compatible)** in **cookie mode**: no
  `/en` or `/bn` URL segments. Locale comes from the `krishihaat-locale`
  cookie read server-side (`src/i18n/request.ts` + root layout);
  missing/invalid ⇒ English (default). Shared links, typed routes, and
  the auth proxy are untouched.
- Switching sets the cookie and calls `router.refresh()` — no reload,
  current page/query preserved. The server-rendered `<html lang>` and
  client messages always agree (no hydration mismatch).
- **Brand rule:** `KrishiHaat` is a proper noun and is never translated
  into Bengali or any other form, in any locale, including metadata.
- Bengali typography: `Noto Sans Bengali` (next/font, `--font-bn`) as a
  per-character fallback after Sora/DM Sans under `html[lang="bn"]`.
- Formatting localizes via `Intl` (dates/month names in Bengali;
  Latin digits `bn-BD-u-nu-latn` so BDT amounts stay readable).
  Database values, prices, and payment calculations never change.
- Only interface text is translated. User-generated content (names,
  reviews, descriptions, AI responses) stays as stored.
- Tradeoff accepted: reading the locale cookie in the root layout
  makes previously static pages dynamic. Locale-segment routing was
  rejected because it would restructure every route and auth flow.
- Translations live in `messages/en.json` (source of truth for typed
  keys) and `messages/bn.json` (mirrored tree), organized by feature
  namespace. New strings are added to both files together; the brand
  name stays literal in both.
