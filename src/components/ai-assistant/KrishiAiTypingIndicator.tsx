"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

/**
 * "Krishi AI is thinking" indicator: bare dots in the message flow.
 * Opacity-only pulse (no transform) so the animation can't fight the
 * scroll container. Static under prefers-reduced-motion (§21/§22).
 */
export function KrishiAiTypingIndicator() {
  const t = useTranslations("aiAssistant");
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <div role="status" aria-label={t("thinking")} className="flex items-center gap-1.5 px-1 py-2">
      {[0, 1, 2].map((index) =>
        reduceMotion ? (
          <span key={index} aria-hidden className="size-1.5 rounded-full bg-muted-foreground" />
        ) : (
          <motion.span
            key={index}
            aria-hidden
            className="size-1.5 rounded-full bg-muted-foreground"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1.1,
              repeat: Infinity,
              delay: index * 0.18,
              ease: "easeInOut",
            }}
          />
        ),
      )}
      <span className="sr-only">{t("thinking")}</span>
    </div>
  );
}
