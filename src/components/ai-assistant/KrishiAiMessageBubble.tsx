"use client";

import { motion, useReducedMotion } from "motion/react";
import { RotateCcw, Sprout } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/ai-assistant/types";

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(date);
}

interface KrishiAiMessageBubbleProps {
  message: ChatMessage;
  onRetry?: (messageId: string) => void;
}

/**
 * One chat message. User bubbles sit right on brand-900; assistant bubbles
 * sit left with the Krishi AI avatar on a neutral sand surface (COMPONENT-PLAN
 * ChatBubble). Error replies carry an inline retry action.
 */
export function KrishiAiMessageBubble({ message, onRetry }: KrishiAiMessageBubbleProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const isUser = message.role === "user";
  const isError = message.status === "error";
  const time = formatTime(message.timestamp);

  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0.12 : 0.22, ease: "easeOut" }}
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser ? (
        <Avatar className="mt-0.5 mr-2.5 size-8 shrink-0" aria-hidden>
          <AvatarFallback className="bg-brand-900 text-cream">
            <Sprout className="size-4" aria-hidden />
          </AvatarFallback>
        </Avatar>
      ) : null}

      <div className={cn("flex max-w-[82%] flex-col sm:max-w-[78%]", isUser && "items-end")}>
        <div
          className={cn(
            "px-4 py-3 text-[15px] leading-6 break-words whitespace-pre-wrap",
            isUser &&
              "rounded-2xl rounded-br-md bg-brand-900 text-white",
            !isUser &&
              !isError &&
              "rounded-2xl rounded-bl-md border border-line bg-white text-ink",
            isError &&
              "rounded-2xl rounded-bl-md bg-[#fdecea] text-[#7a1f1a]",
          )}
        >
          <p>{message.content}</p>
          {isError && onRetry ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onRetry(message.id)}
              className="mt-2 h-8 px-2 text-[#b3261e] hover:bg-white/60 hover:text-[#b3261e] focus-visible:ring-[#b3261e]"
            >
              <RotateCcw aria-hidden className="size-3.5" />
              Try again
            </Button>
          ) : null}
        </div>
        {time ? (
          <time dateTime={message.timestamp} className="mt-1 px-1 text-[11px] text-muted-foreground">
            {time}
          </time>
        ) : null}
      </div>
    </motion.div>
  );
}
