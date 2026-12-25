"use client";

import { Wheat } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * ChatGPT-style centered greeting for the empty conversation.
 * The composer and suggestion cards are rendered by the page around this
 * block (greeting → composer → suggestions), matching that layout rhythm.
 */
export function KrishiAiWelcome() {
  const t = useTranslations("aiAssistant");
  return (
    <div className="flex flex-col items-center text-center">
      <span
        aria-hidden
        className="mb-4 flex size-11 items-center justify-center rounded-full bg-primary text-cream"
      >
        <Wheat className="size-5" />
      </span>
      <h1 className="font-display text-[26px] leading-tight font-semibold text-foreground sm:text-[32px]">
        {t("welcomeTitle")}
      </h1>
      <p className="mt-2.5 max-w-md text-sm leading-6 text-muted-foreground sm:text-[15px]">
        {t("welcomeDescription")}
      </p>
    </div>
  );
}
