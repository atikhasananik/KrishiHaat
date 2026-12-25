"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * Floating back-to-top button (DESIGN-DIRECTION §8, register C21).
 * Appears after scrolling 600px; smooth-scrolls to top, instant under
 * prefers-reduced-motion. Purpose-bound motion per §22 (≤600ms, opacity/
 * translate only) — it answers the user's scroll action.
 */
export function BackToTopButton() {
  const t = useTranslations("common");
  const reduceMotion = useReducedMotion() ?? false;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          aria-label={t("backToTop")}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: reduceMotion ? 0.15 : 0.25, ease: "easeOut" }}
          className="fixed right-5 bottom-5 z-50 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-leaf text-brand-950 shadow-lg shadow-brand-950/30 ring-1 ring-ink/10 transition-colors duration-200 hover:bg-cream focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none motion-reduce:transition-none lg:right-6 lg:bottom-6"
        >
          <ArrowUp aria-hidden className="size-5" strokeWidth={2.2} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
