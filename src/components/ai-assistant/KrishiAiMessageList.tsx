"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import type { ChatMessage } from "@/lib/ai-assistant/types";
import { KrishiAiMessageBubble } from "./KrishiAiMessageBubble";
import { KrishiAiTypingIndicator } from "./KrishiAiTypingIndicator";

interface KrishiAiMessageListProps {
  messages: ChatMessage[];
  isResponding: boolean;
  onRetry: (messageId: string) => void;
}

/**
 * Scrollable conversation surface: a centered reading column
 * (`max-w-3xl`, ChatGPT rhythm). Auto-scrolls to the newest message when
 * the reader is already near the bottom (or just sent a message); scrolling
 * up to re-read history is never interrupted. Instant under reduced motion.
 */
export function KrishiAiMessageList({
  messages,
  isResponding,
  onRetry,
}: KrishiAiMessageListProps) {
  const reduceMotion = useReducedMotion() ?? false;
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
    const justSent = countGrew && lastMessage?.role === "user";
    lastMessageCountRef.current = messages.length;

    if (justSent || stickToBottomRef.current) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    }
  }, [messages, isResponding, reduceMotion]);

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      role="log"
      aria-label="Conversation with Krishi AI"
      aria-live="polite"
      className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
        {messages.map((message) => (
          <KrishiAiMessageBubble key={message.id} message={message} onRetry={onRetry} />
        ))}
        {isResponding ? <KrishiAiTypingIndicator /> : null}
      </div>
    </div>
  );
}
