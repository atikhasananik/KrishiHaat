"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import type { HeroSlide } from "./slides";

/**
 * Full-bleed background stack. Every slide stays mounted and crossfades by
 * opacity from the shared active index, so it can never drift out of sync
 * with the foreground image. Decorative layer — hidden from AT.
 */
export function HeroBackgroundSlider({
  slides,
  activeIndex,
  reduceMotion,
}: {
  slides: HeroSlide[];
  activeIndex: number;
  reduceMotion: boolean;
}) {
  return (
    <div aria-hidden className="absolute inset-0">
      {slides.map((slide, i) => (
        <motion.div
          key={slide.id}
          className="absolute inset-0"
          initial={false}
          animate={{ opacity: i === activeIndex ? 1 : 0 }}
          transition={{
            duration: reduceMotion ? 0 : 1,
            ease: "easeInOut",
          }}
        >
          <Image
            src={slide.src}
            alt=""
            fill
            priority={i === 0}
            sizes="100vw"
            className={cn("object-cover", slide.bgClassName)}
          />
        </motion.div>
      ))}
    </div>
  );
}
