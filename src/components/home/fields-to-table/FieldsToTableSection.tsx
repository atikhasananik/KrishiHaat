"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { JourneyStage } from "./JourneyStage";
import { JOURNEY_STAGES } from "./stages";

/**
 * "From Our Fields to Your Table" — farm-side storytelling timeline on deep
 * forest green, visually distinct from the buyer-process How It Works
 * section above (DESIGN-DIRECTION §8, register C17).
 */
export function FieldsToTableSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const t = useTranslations("home");
  const stages = JOURNEY_STAGES.map((stage) => ({
    ...stage,
    title: t(`journey.${stage.id}.title`),
    description: t(`journey.${stage.id}.description`),
    alt: t(`journey.${stage.id}.alt`),
  }));

  return (
    <section
      aria-labelledby="fields-to-table-heading"
      className="bg-brand-950 text-cream"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <p className="flex items-center gap-2.5 text-sm font-semibold text-leaf">
            <span aria-hidden className="h-px w-8 bg-leaf" />{t("journeyKicker")}
          </p>
          <h2
            id="fields-to-table-heading"
            className="font-display mt-4 text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-cream lg:text-[32px] lg:leading-[40px]"
          >
            {t("fieldsToTable")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-cream/75 lg:text-lg">
            {t("journeyDescription")}
          </p>
        </motion.div>

        <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-8">
          {stages.map((stage, i) => (
            <JourneyStage
              key={stage.id}
              stage={stage}
              index={i}
              showConnector={i < JOURNEY_STAGES.length - 1}
              reduceMotion={reduceMotion}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
