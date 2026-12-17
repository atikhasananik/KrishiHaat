"use client";

import { motion } from "motion/react";
import type { ProcessStepData } from "./steps";

/**
 * One journey step. Single markup tree for all breakpoints:
 * mobile = icon rail left + text right; desktop = centred column
 * (number → icon → title → description) over the connector line.
 */
export function ProcessStep({
  step,
  index,
  reduceMotion,
}: {
  step: ProcessStepData;
  index: number;
  reduceMotion: boolean;
}) {
  const Icon = step.icon;

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{
        duration: reduceMotion ? 0 : 0.45,
        delay: reduceMotion ? 0 : index * 0.06,
        ease: "easeOut",
      }}
      className="group relative flex gap-4 sm:gap-5 lg:flex-col lg:items-center lg:gap-0 lg:text-center"
    >
      <p
        aria-hidden
        className="hidden text-sm font-semibold tracking-wide text-leaf tabular-nums lg:order-1 lg:mb-4 lg:block"
      >
        {step.number}
      </p>

      <div className="relative z-10 shrink-0 lg:order-2">
        <div className="flex size-14 items-center justify-center rounded-full bg-white ring-1 ring-line transition-transform duration-200 lg:size-16 lg:group-hover:-translate-y-0.5">
          <Icon
            aria-hidden
            className="size-6 text-brand-900 lg:size-7"
            strokeWidth={1.8}
          />
        </div>
      </div>

      <div className="min-w-0 lg:order-3">
        <p
          aria-hidden
          className="text-sm font-semibold tracking-wide text-leaf tabular-nums lg:hidden"
        >
          {step.number}
        </p>
        <h3 className="font-display mt-1 text-lg font-semibold text-brand-900 lg:mt-5 lg:text-xl">
          {step.title}
        </h3>
        <p className="mt-2 max-w-[34ch] text-[15px] leading-relaxed text-muted-foreground lg:mx-auto">
          {step.description}
        </p>
        {step.note ? (
          <p className="mt-3 text-[13px] leading-relaxed font-medium text-brand-700">
            {step.note}
          </p>
        ) : null}
      </div>
    </motion.li>
  );
}
