"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * "Krishi AI is thinking" indicator: bare dots in the message flow.
 * Static (no pulse) under prefers-reduced-motion, per DESIGN-DIRECTION §21/§22.
 */
export function KrishiAiTypingIndicator() {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <div role="status" aria-label="Krishi AI is thinking" className="flex items-center gap-1.5 px-1 py-2">
      {[0, 1, 2].map((index) =>
        reduceMotion ? (
          <span key={index} aria-hidden className="size-1.5 rounded-full bg-muted-foreground" />
        ) : (
          <motion.span
            key={index}
            aria-hidden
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
      <span className="sr-only">Krishi AI is thinking…</span>
    </div>
  );
}
