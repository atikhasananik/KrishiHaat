This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Environment

Copy `.env.example` to `.env.local` (git-ignored) and fill in the values. Browser-visible variables are `NEXT_PUBLIC_BETTER_AUTH_URL` (Express origin locally; the frontend origin in production) and `NEXT_PUBLIC_SITE_URL` (canonical public origin used for metadata, `robots.txt`, `sitemap.xml` and social image URLs; falls back to `https://krishihaat-lemon.vercel.app`). Production server-only routing uses `API_PROXY_TARGET` and `API_ORIGIN`; secrets live only in `../KrishiHaat-Server/.env`.

## Asset credits

- Hero photograph (`public/images/krishihaat-hero.webp`): "Farmer Holding Basket with Fresh Harvest of Fruits and Vegetables" via Pexels (photo 4975353), used under the Pexels License (free commercial use; attribution appreciated, not required). Photographer credited by same-series attribution to Gustavo Fring — see `docs/07-design/DESIGN-DIRECTION.md` §24 for source, licence, and verification caveats.

## Krishi AI chatbot

Krishi AI lives at **`/ai-assistant`** (navbar “AI Assistant”) — a ChatGPT-style full-page chat with per-account saved history (database; localStorage cache), suggested prompts, typing indicator, and retry on failure. **Login is required** (Buyer/Operator accounts; guests see a login prompt).

How it communicates:

```
Browser (/ai-assistant page)
  → POST /api/v1/ai/chat  { conversationId, messages: [{role, content}…] }   (Bearer JWT via lib/api apiFetch; last 20 messages)
  → KrishiHaat Express server (modules/ai) — adds its system prompt + live open-batch context
  → Groq API (server-side only; GROQ_API_KEY never reaches the browser)
  → { success, message, data: { reply } }  → rendered as the assistant bubble
```

The client service is `src/lib/ai-assistant/groq-chat-service.ts`; conversation state is `src/hooks/useKrishiAiChat.ts`. No client environment variable is needed for AI (only the usual `NEXT_PUBLIC_BETTER_AUTH_URL` pointing at the Express server). To enable live replies, set `GROQ_API_KEY` in the **server's** `.env` and restart the server — see `../KrishiHaat-Server/README.md`.
