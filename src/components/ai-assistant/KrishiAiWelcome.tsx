"use client";

import { Sparkles, Sprout } from "lucide-react";

/**
 * ChatGPT-style centered greeting for the empty conversation.
 * The composer and suggestion cards are rendered by the page around this
 * block (greeting → composer → suggestions), matching that layout rhythm.
 */
export function KrishiAiWelcome() {
  return (
    <div className="flex flex-col items-center text-center">
      <span
        aria-hidden
        className="mb-4 flex size-11 items-center justify-center rounded-full bg-brand-900 text-cream"
      >
        <Sprout className="size-5" />
      </span>
      <h1 className="font-display text-[26px] leading-tight font-semibold text-brand-950 sm:text-[32px]">
        How can I help your harvest today?
      </h1>
      <p className="mt-2.5 max-w-md text-sm leading-6 text-muted-foreground sm:text-[15px]">
        Ask me about crops, farming practices, harvest planning, or finding the
        right harvest batches on KrishiHaat.
      </p>
      <p className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-xs font-medium text-brand-900">
        <Sparkles aria-hidden className="size-3.5" />
        Preview — simulated replies for now
      </p>
    </div>
  );
}
