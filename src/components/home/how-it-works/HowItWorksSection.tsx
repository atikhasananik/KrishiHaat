"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { ProcessStep } from "./ProcessStep";
import { PROCESS_STEPS } from "./steps";

/**
 * "How KrishiHaat Works" — connected four-step journey on the sand band
 * (DESIGN-DIRECTION §8). Desktop: horizontal dashed path behind the icon
 * circles; mobile: vertical dashed timeline in the icon rail.
 */
export function HowItWorksSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const t = useTranslations("home");
  const steps = PROCESS_STEPS.map((step) => ({
    ...step,
    title: t(`process.${step.id}.title`),
    description: t(`process.${step.id}.description`),
    note: step.note ? t(`process.${step.id}.note`) : undefined,
  }));

  return (
    <section aria-labelledby="how-it-works-heading" className="bg-sand">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeOut" }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="flex items-center justify-center gap-2.5 text-sm font-semibold text-leaf">
            <span aria-hidden className="h-px w-8 bg-leaf" />
            {t("howItWorks")}
            <span aria-hidden className="h-px w-8 bg-leaf" />
          </p>
          <h2
            id="how-it-works-heading"
            className="font-display mt-4 scroll-mt-48 text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-brand-900 lg:text-[32px] lg:leading-[40px]"
          >
            {t("simpleJourney")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground lg:text-lg">
            {t("processDescription")}
          </p>
        </motion.div>

        <div className="relative mt-12 lg:mt-16">
          {/* Desktop connector: reveals left→right behind the icon circles */}
          <motion.div
            aria-hidden
            initial={reduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: reduceMotion ? 0 : 0.6, ease: "easeOut" }}
            className="absolute top-[68px] right-[12%] left-[12%] hidden origin-left border-t-2 border-dashed border-leaf/50 lg:block"
          />
          {/* Mobile vertical timeline in the icon rail */}
          <div
            aria-hidden
            className="absolute top-8 bottom-8 left-7 border-l-2 border-dashed border-leaf/50 md:hidden"
          />

          <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {steps.map((step, i) => (
              <ProcessStep
                key={step.id}
                step={step}
                index={i}
                reduceMotion={reduceMotion}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
