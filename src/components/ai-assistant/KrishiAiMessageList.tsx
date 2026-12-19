"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import type { ChatMessage } from "@/lib/ai-assistant/types";
import { KrishiAiMessageBubble } from "./KrishiAiMessageBubble";
import { KrishiAiTypingIndicator } from "./KrishiAiTypingIndicator";
import { KrishiAiWelcome } from "./KrishiAiWelcome";

interface KrishiAiMessageListProps {
  messages: ChatMessage[];
  isResponding: boolean;
  onSuggestionSelect: (prompt: string) => void;
  onRetry: (messageId: string) => void;
}

/**
 * Scrollable conversation surface.
 *
 * Auto-scrolls to the newest message when the reader is already near the
 * bottom (or just sent a message); scrolling up to re-read history is never
 * interrupted. Motion is instant under prefers-reduced-motion.
 */
export function KrishiAiMessageList({
  messages,
  isResponding,
  onSuggestionSelect,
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

  const isEmpty = messages.length === 0 && !isResponding;

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      role="log"
      aria-label="Conversation with Krishi AI"
      aria-live="polite"
      className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]"
    >
      {isEmpty ? (
        <KrishiAiWelcome onSuggestionSelect={onSuggestionSelect} />
      ) : (
        <div className="flex flex-col gap-4 px-4 py-4 sm:px-5">
          {messages.map((message) => (
            <KrishiAiMessageBubble key={message.id} message={message} onRetry={onRetry} />
          ))}
          {isResponding ? <KrishiAiTypingIndicator /> : null}
        </div>
      )}
    </div>
  );
}
