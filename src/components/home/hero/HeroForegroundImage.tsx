"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { HeroSlide } from "./slides";

/**
 * Framed foreground photo. Uses the same slide index and source image as the
 * background layer; inactive slides are aria-hidden and non-interactive.
 */
export function HeroForegroundImage({
  slides,
  activeIndex,
  reduceMotion,
}: {
  slides: HeroSlide[];
  activeIndex: number;
  reduceMotion: boolean;
}) {
  const t = useTranslations("home");
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/25 lg:aspect-[4/3]">
      {slides.map((slide, i) => {
        const active = i === activeIndex;
        return (
          <motion.div
            key={slide.id}
            className="absolute inset-0"
            aria-hidden={!active}
            initial={false}
            animate={{ opacity: active ? 1 : 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.7,
              delay: active && !reduceMotion ? 0.08 : 0,
              ease: "easeOut",
            }}
          >
            <Image
              src={slide.src}
              alt={active ? t(`hero.${slide.id}.alt`) : ""}
              fill
              priority={i === 0}
              sizes="(min-width: 1280px) 480px, (min-width: 1024px) 40vw, (min-width: 768px) calc(100vw - 48px), calc(100vw - 32px)"
              className={cn(
                "object-cover",
                slide.fgClassName,
                !active && "pointer-events-none",
              )}
            />
          </motion.div>
        );
      })}
    </div>
  );
}
