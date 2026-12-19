"use client";

import { Sprout } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { WELCOME_SUGGESTIONS } from "./suggestions";

interface KrishiAiWelcomeProps {
  onSuggestionSelect: (prompt: string) => void;
}

/**
 * Empty-conversation welcome: Krishi AI identity, the greeting copy, the
 * four starter prompts, and an honest preview notice (this frontend-only
 * phase uses simulated replies — no live data is claimed).
 */
export function KrishiAiWelcome({ onSuggestionSelect }: KrishiAiWelcomeProps) {
  return (
    <div className="flex flex-col items-start px-5 py-6 sm:px-6">
      <Avatar className="size-12" aria-hidden>
        <AvatarFallback className="bg-brand-900 text-cream">
          <Sprout className="size-6" aria-hidden />
        </AvatarFallback>
      </Avatar>

      <h3 className="font-display mt-4 text-xl leading-snug font-semibold text-brand-950">
        Hello! How can I help your harvest today?
      </h3>
      <p className="mt-2 max-w-prose text-[15px] leading-6 text-muted-foreground">
        Ask me about crops, farming practices, harvest planning, or finding the right
        harvest batches on KrishiHaat.
      </p>

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-sand px-3.5 py-3 text-[13px] leading-5 text-ink">
        <Badge variant="secondary" className="mt-0.5 shrink-0 bg-white font-medium text-brand-900">
          Preview
        </Badge>
        <p>
          Responses are simulated for now — Krishi AI isn’t connected to live harvest
          data yet.
        </p>
      </div>

      <div className="mt-5 grid w-full gap-2.5" role="group" aria-label="Suggested questions">
        {WELCOME_SUGGESTIONS.map((suggestion) => {
          const Icon = suggestion.icon;
          return (
            <button
              key={suggestion.label}
              type="button"
              onClick={() => onSuggestionSelect(suggestion.prompt)}
              className="flex min-h-11 items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-left text-[15px] font-medium text-ink transition-colors duration-150 hover:border-brand-700 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none"
            >
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-900"
              >
                <Icon className="size-4" />
              </span>
              {suggestion.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
