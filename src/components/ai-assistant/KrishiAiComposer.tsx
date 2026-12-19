"use client";

import * as React from "react";
import { SendHorizonal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { MAX_CHAT_MESSAGE_LENGTH } from "@/lib/ai-assistant/types";

interface KrishiAiComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isResponding: boolean;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
}

/**
 * Message composer: auto-growing textarea (Enter sends, Shift+Enter adds a
 * line), length counter near the API-SPEC limit, and the standing AI
 * disclaimer. Bottom padding respects the device safe area on mobile.
 */
export function KrishiAiComposer({
  value,
  onChange,
  onSend,
  isResponding,
  textareaRef,
}: KrishiAiComposerProps) {
  const nearLimit = MAX_CHAT_MESSAGE_LENGTH - value.length <= 200;
  const canSend = value.trim().length > 0 && !isResponding;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (canSend) onSend();
    }
  };

  return (
    <div className="border-t border-line bg-white px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (canSend) onSend();
        }}
        className="flex items-end gap-2"
      >
        <label htmlFor="krishi-ai-composer" className="sr-only">
          Message Krishi AI
        </label>
        <Textarea
          id="krishi-ai-composer"
          ref={textareaRef}
          value={value}
          onChange={(event) =>
            onChange(event.target.value.slice(0, MAX_CHAT_MESSAGE_LENGTH))
          }
          onKeyDown={handleKeyDown}
          placeholder="Ask about crops, harvests, or pre-ordering…"
          rows={1}
          maxLength={MAX_CHAT_MESSAGE_LENGTH}
          aria-describedby="krishi-ai-disclaimer"
          className={cn(
            "max-h-36 min-h-11 flex-1 resize-none overflow-y-auto rounded-xl border-line bg-cream/60 px-3.5 py-2.5",
            "text-base focus-visible:border-brand-700 focus-visible:ring-brand-700/40 sm:text-[15px]",
          )}
        />
        <Button
          type="submit"
          size="icon-lg"
          disabled={!canSend}
          aria-label="Send message"
          className="size-11 shrink-0 rounded-full bg-brand-900 text-white hover:bg-brand-950 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-0 disabled:bg-brand-900"
        >
          <SendHorizonal aria-hidden className="size-5" />
        </Button>
      </form>

      <div className="mt-2 flex items-baseline justify-between gap-3">
        <p id="krishi-ai-disclaimer" className="text-[11px] leading-4 text-muted-foreground">
          AI can make mistakes. Verify important agricultural information.
        </p>
        {nearLimit ? (
          <span
            aria-live="polite"
            className={cn(
              "shrink-0 text-[11px] tabular-nums",
              value.length >= MAX_CHAT_MESSAGE_LENGTH
                ? "font-medium text-[#b3261e]"
                : "text-muted-foreground",
            )}
          >
            {value.length}/{MAX_CHAT_MESSAGE_LENGTH}
          </span>
        ) : null}
      </div>
    </div>
  );
}
