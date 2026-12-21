"use client";

import { motion, useReducedMotion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/ai-assistant/types";
import { BatchCard } from "@/components/batches/batch-card";
import { KrishiAiMarkdown } from "./KrishiAiMarkdown";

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
  const isBangla = /\p{Script=Bengali}/u.test(message.content);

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
        <div className="rounded-2xl bg-destructive-soft px-4 py-3">
          <p className="text-[15px] leading-6 break-words whitespace-pre-wrap text-destructive">
            {message.content}
          </p>
          {onRetry ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onRetry(message.id)}
              className="-ml-2 mt-1.5 h-8 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive focus-visible:ring-destructive"
            >
              <RotateCcw aria-hidden className="size-3.5" />
              Try again
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">
          <KrishiAiMarkdown content={message.content} />
          {message.batches?.length ? (
            <section aria-label={isBangla ? "মিলে যাওয়া ব্যাচ" : "Matching harvest batches"}>
              <p className="mb-3 text-xs leading-5 text-muted-foreground">
                {isBangla
                  ? "মজুত পরিবর্তিত হতে পারে। অর্ডারের আগে প্রতিটি ব্যাচের বর্তমান তথ্য দেখুন।"
                  : "Availability can change. Check each batch for current details before ordering."}
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {message.batches.map((batch) => (
                  <BatchCard key={batch._id} batch={batch} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </motion.div>
  );
}
