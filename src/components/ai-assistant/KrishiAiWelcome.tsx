"use client";

import { Wheat } from "lucide-react";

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
        className="mb-4 flex size-11 items-center justify-center rounded-full bg-primary text-cream"
      >
        <Wheat className="size-5" />
      </span>
      <h1 className="font-display text-[26px] leading-tight font-semibold text-foreground sm:text-[32px]">
        Hi, I&apos;m Krishi AI 🌱
      </h1>
      <p className="mt-2.5 max-w-md text-sm leading-6 text-muted-foreground sm:text-[15px]">
        Your friendly assistant at KrishiHaat — I can help you discover fresh
        harvests, explore available crops, compare prices, or understand how
        our marketplace works. Ask me anything, in English or Bengali.
      </p>
    </div>
  );
}
