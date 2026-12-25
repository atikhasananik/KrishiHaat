"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { ChatMessage } from "@/lib/ai-assistant/types";
import { KrishiAiMessageBubble } from "./KrishiAiMessageBubble";
import { KrishiAiTypingIndicator } from "./KrishiAiTypingIndicator";

interface KrishiAiMessageListProps {
  messages: ChatMessage[];
  isResponding: boolean;
  onRetry: (messageId: string) => void;
  onSuggestion?: (prompt: string) => void;
}

/**
 * Scrollable conversation surface: a centered reading column
 * (`max-w-3xl`, ChatGPT rhythm).
 *
 * Scroll policy (no smooth scrolling — it fought the typing indicator and
 * made the page feel like it scrolled forever):
 * - User just sent: jump instantly to the bottom (their bubble + dots).
 * - While the assistant is thinking: NEVER scroll — the list is frozen.
 * - Assistant reply arrives: jump instantly only if the reader was already
 *   near the bottom; if they scrolled up to read, they are not moved.
 */
export function KrishiAiMessageList({
  messages,
  isResponding,
  onRetry,
  onSuggestion,
}: KrishiAiMessageListProps) {
  const t = useTranslations("aiAssistant");
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const stickToBottomRef = React.useRef(true);
  const lastMessageCountRef = React.useRef(messages.length);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
  };

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const countGrew = messages.length > lastMessageCountRef.current;
    const lastMessage = messages[messages.length - 1];
    lastMessageCountRef.current = messages.length;

    if (countGrew && lastMessage?.role === "user") {
      // Just sent (same commit also flips isResponding): land instantly on
      // the new bubble and typing dots, then freeze while thinking.
      stickToBottomRef.current = true;
      el.scrollTop = el.scrollHeight;
      return;
    }

    if (isResponding) return; // frozen while the assistant is thinking

    if (countGrew && stickToBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isResponding]);

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      data-lenis-prevent
      role="log"
      aria-label={t("conversation")}
      aria-live="polite"
      className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
        {messages.map((message) => (
          <KrishiAiMessageBubble key={message.id} message={message} onRetry={onRetry} onSuggestion={onSuggestion} />
        ))}
        {isResponding ? <KrishiAiTypingIndicator /> : null}
      </div>
    </div>
  );
}
