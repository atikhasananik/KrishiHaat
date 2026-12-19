"use client";

import { motion, useReducedMotion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/ai-assistant/types";

interface KrishiAiMessageBubbleProps {
  message: ChatMessage;
  onRetry?: (messageId: string) => void;
}

/**
 * One chat message, ChatGPT-style: the user's message sits in a soft sand
 * bubble on the right; the assistant's reply is plain text across the
 * column (no bubble, no avatar). Error replies get an inline retry.
 */
export function KrishiAiMessageBubble({ message, onRetry }: KrishiAiMessageBubbleProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const isUser = message.role === "user";
  const isError = message.status === "error";

  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0.12 : 0.22, ease: "easeOut" }}
      className={cn("w-full", isUser && "flex justify-end")}
    >
      {isUser ? (
        <p className="max-w-[85%] rounded-3xl bg-sand px-4 py-2.5 text-[15px] leading-6 break-words whitespace-pre-wrap text-ink sm:max-w-[72%]">
          {message.content}
        </p>
      ) : isError ? (
        <div className="rounded-2xl bg-[#fdecea] px-4 py-3">
          <p className="text-[15px] leading-6 break-words whitespace-pre-wrap text-[#7a1f1a]">
            {message.content}
          </p>
          {onRetry ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onRetry(message.id)}
              className="-ml-2 mt-1.5 h-8 px-2 text-[#b3261e] hover:bg-white/60 hover:text-[#b3261e] focus-visible:ring-[#b3261e]"
            >
              <RotateCcw aria-hidden className="size-3.5" />
              Try again
            </Button>
          ) : null}
        </div>
      ) : (
        <p className="text-[15px] leading-7 break-words whitespace-pre-wrap text-ink">
          {message.content}
        </p>
      )}
    </motion.div>
  );
}
