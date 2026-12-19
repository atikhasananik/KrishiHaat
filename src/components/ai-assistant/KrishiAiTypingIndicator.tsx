"use client";

import { motion, useReducedMotion } from "motion/react";
import { Sprout } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

/**
 * "Krishi AI is thinking" indicator: three dots on the assistant surface.
 * Static (no pulse) under prefers-reduced-motion, per DESIGN-DIRECTION §21/§22.
 */
export function KrishiAiTypingIndicator() {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <div className="flex items-start" role="status" aria-label="Krishi AI is thinking">
      <Avatar className="mt-0.5 mr-2.5 size-8 shrink-0" aria-hidden>
        <AvatarFallback className="bg-brand-900 text-cream">
          <Sprout className="size-4" aria-hidden />
        </AvatarFallback>
      </Avatar>
      <div
        aria-hidden
        className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3.5"
      >
        {[0, 1, 2].map((index) =>
          reduceMotion ? (
            <span key={index} className="size-1.5 rounded-full bg-muted-foreground" />
          ) : (
            <motion.span
              key={index}
              className="size-1.5 rounded-full bg-muted-foreground"
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
              transition={{
                duration: 1.1,
                repeat: Infinity,
                delay: index * 0.18,
                ease: "easeInOut",
              }}
            />
          ),
        )}
      </div>
      <span className="sr-only">Krishi AI is thinking…</span>
    </div>
  );
}
