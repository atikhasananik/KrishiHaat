"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { JourneyStageData } from "./stages";

/**
 * One farm-journey stage on the dark editorial band: photo first, then
 * number/title/description. Desktop stages link via a dashed connector in
 * the grid gap; mobile stages link via a short vertical dashed segment.
 */
export function JourneyStage({
  stage,
  index,
  showConnector,
  reduceMotion,
}: {
  stage: JourneyStageData;
  index: number;
  showConnector: boolean;
  reduceMotion: boolean;
}) {
  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        duration: reduceMotion ? 0 : 0.45,
        delay: reduceMotion ? 0 : index * 0.06,
        ease: "easeOut",
      }}
      className="group relative"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl ring-1 ring-white/15 lg:aspect-[4/3]">
        <Image
          src={stage.image}
          alt={stage.alt}
          fill
          sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, calc(100vw - 32px)"
          className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
        {showConnector ? (
          <span
            aria-hidden
            className="absolute top-1/2 -right-8 hidden w-8 -translate-y-1/2 items-center justify-center lg:flex"
          >
            <span className="absolute inset-x-0 border-t-2 border-dashed border-leaf/60" />
            <ChevronRight className="relative size-4 bg-brand-950 px-0.5 text-leaf" />
          </span>
        ) : null}
      </div>

      <p
        aria-hidden
        className="mt-5 text-sm font-semibold tracking-wide text-leaf tabular-nums"
      >
        {stage.number}
      </p>
      <h3 className="mt-1.5 text-xl font-semibold text-cream">{stage.title}</h3>
      <p className="mt-2 max-w-[36ch] text-[15px] leading-relaxed text-cream/75">
        {stage.description}
      </p>

      {showConnector ? (
        <div
          aria-hidden
          className="mt-6 flex flex-col items-center gap-1 sm:hidden"
        >
          <span className="h-6 border-l-2 border-dashed border-leaf/60" />
          <ChevronDown className="size-4 text-leaf" />
        </div>
      ) : null}
    </motion.li>
  );
}
