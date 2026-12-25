"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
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
 * Message composer (ChatGPT-style pill): borderless auto-growing textarea
 * inside a white rounded pill with a round brand-900 send button.
 * Enter sends, Shift+Enter adds a line; the AI disclaimer sits centered
 * beneath the pill. Safe-area padding is the caller's job (bottom bar).
 */
export function KrishiAiComposer({
  value,
  onChange,
  onSend,
  isResponding,
  textareaRef,
}: KrishiAiComposerProps) {
  const t = useTranslations("aiAssistant");
  const nearLimit = MAX_CHAT_MESSAGE_LENGTH - value.length <= 200;
  const canSend = value.trim().length > 0 && !isResponding;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (canSend) onSend();
    }
  };

  return (
    <div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (canSend) onSend();
        }}
        className="flex items-end gap-1.5 rounded-[26px] border border-line bg-card py-1.5 pr-1.5 pl-3 shadow-[0_2px_12px_rgba(11,46,31,0.06)] transition-colors duration-150 focus-within:border-brand-700/60"
      >
        <label htmlFor="krishi-ai-composer" className="sr-only">
          {t("messageLabel")}
        </label>
        <Textarea
          id="krishi-ai-composer"
          ref={textareaRef}
          value={value}
          onChange={(event) =>
            onChange(event.target.value.slice(0, MAX_CHAT_MESSAGE_LENGTH))
          }
          onKeyDown={handleKeyDown}
          placeholder={t("composerPlaceholder")}
          rows={1}
          maxLength={MAX_CHAT_MESSAGE_LENGTH}
          aria-describedby="krishi-ai-disclaimer"
          className={cn(
            "max-h-36 min-h-9 flex-1 resize-none overflow-y-auto rounded-none border-0 bg-transparent px-1.5 py-1.5",
            "text-base shadow-none focus-visible:border-0 focus-visible:ring-0 sm:text-[15px]",
          )}
        />
        <Button
          type="submit"
          size="icon-lg"
          disabled={!canSend}
          aria-label={t("sendMessage")}
          className="size-9 shrink-0 rounded-full bg-primary text-white hover:bg-brand-950 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-0 disabled:bg-primary"
        >
          <SendHorizonal aria-hidden className="size-4.5" />
        </Button>
      </form>

      <p
        id="krishi-ai-disclaimer"
        className="mt-2.5 text-center text-[11px] leading-4 text-muted-foreground"
      >
        {t("disclaimer")}
        {nearLimit ? (
          <span
            aria-live="polite"
            className={cn(
              "ml-2 tabular-nums",
              value.length >= MAX_CHAT_MESSAGE_LENGTH
                ? "font-medium text-destructive"
                : undefined,
            )}
          >
            {value.length}/{MAX_CHAT_MESSAGE_LENGTH}
          </span>
        ) : null}
      </p>
    </div>
  );
}
