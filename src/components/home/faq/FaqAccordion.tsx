"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FAQS, type Faq } from "./faqs";

/**
 * Single-open, collapsible FAQ accordion (DESIGN-DIRECTION §8, §27 C19).
 * Base UI supplies keyboard navigation and aria wiring; the first question
 * starts open. Numbers are visual-only (aria-hidden).
 */
function FaqItem({ faq, number }: { faq: Faq; number: string }) {
  const t = useTranslations("home");
  return (
    <AccordionItem value={faq.id} className="border-b border-line">
      <AccordionTrigger className="gap-4 px-1 py-5 lg:py-6">
        <span className="flex flex-1 items-start gap-4 text-left">
          <span
            aria-hidden
            className="font-display w-8 shrink-0 pt-0.5 text-sm font-semibold text-leaf tabular-nums"
          >
            {number}
          </span>
          <span className="flex-1 text-base font-semibold text-brand-900 transition-colors group-aria-expanded/accordion-trigger:text-brand-700 lg:text-lg">
            {t(`faq.${faq.id}.question`)}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="pr-10 pb-6 pl-12 text-[15px] leading-relaxed text-muted-foreground lg:text-base">
        {t(`faq.${faq.id}.answer`)}
      </AccordionContent>
    </AccordionItem>
  );
}

export function FaqAccordion() {
  const reduceMotion = useReducedMotion() ?? false;
  const firstId = FAQS[0]?.id;

  return (
    <Accordion
      defaultValue={firstId ? [firstId] : []}
      className="border-t border-line"
    >
      {FAQS.map((faq, i) => (
        <motion.div
          key={faq.id}
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{
            duration: reduceMotion ? 0 : 0.4,
            delay: reduceMotion ? 0 : i * 0.04,
            ease: "easeOut",
          }}
        >
          <FaqItem
            faq={faq}
            number={String(i + 1).padStart(2, "0")}
          />
        </motion.div>
      ))}
    </Accordion>
  );
}
