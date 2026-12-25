"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { HeroSlide } from "./slides";

/**
 * Hero copy: kicker/heading/subtext rotate with the active slide
 * (DESIGN-DIRECTION §27 C14); search + CTAs stay static so focus and layout
 * never jump during autoplay. Entrance animation runs once on mount.
 */
export function HeroContent({
  slide,
  reduceMotion,
}: {
  slide: HeroSlide;
  reduceMotion: boolean;
}) {
  const t = useTranslations("home");
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.6, ease: "easeOut" }}
      className="min-w-0"
    >
      {/* Fixed height (not min-height): every slide's heading/sub length differs,
          and a locked text zone keeps section height, background crop, and
          controls perfectly still between slides — no content shifting. */}
      <div className="h-[310px] lg:h-[380px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: -12,
                    transition: { duration: 0.3, ease: "easeIn" },
                  }
            }
            transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
          >
            <p className="flex items-center gap-2.5 text-sm font-semibold text-leaf">
              <span aria-hidden className="h-px w-8 bg-leaf" />
              {t(`hero.${slide.id}.kicker`)}
            </p>
            <h1 className="font-display mt-3 max-w-[18ch] text-[clamp(2.375rem,3.4vw+1rem,4.25rem)] leading-[1.05] font-bold tracking-[-0.02em] text-cream lg:mt-4">
              {t(`hero.${slide.id}.heading`)}
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-cream/85 lg:mt-5 lg:text-lg">
              {t(`hero.${slide.id}.subheading`)}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <form
        action="/batches"
        method="get"
        role="search"
        className="mt-5 flex max-w-xl gap-2 lg:mt-7"
      >
        <label htmlFor="hero-search" className="sr-only">
          {t("search")}
        </label>
        <input
          id="hero-search"
          name="search"
          type="search"
          placeholder={t("search")}
          className="h-12 min-w-0 flex-1 rounded-lg border border-white/50 bg-card/95 px-4 text-base text-ink placeholder:text-muted-foreground focus:border-white focus:ring-2 focus:ring-white/60 focus:outline-none"
        />
        <Button
          type="submit"
          className="h-12 shrink-0 bg-leaf px-5 text-base text-brand-950 hover:bg-leaf/90"
        >
          <Search aria-hidden className="size-4" />
          {t("search")}
        </Button>
      </form>

      <div className="mt-4 flex gap-2.5 sm:gap-3 lg:mt-6">
        <Button
          render={<Link href="/batches" />}
          className="h-11 bg-leaf px-3 text-[13px] text-brand-950 hover:bg-leaf/90 sm:h-12 sm:px-6 sm:text-base"
        >
          {t("browseHarvests")}
        </Button>
        <Button
          variant="ghost"
          render={<Link href="/register" />}
          className="h-11 px-3 text-[13px] font-semibold text-white ring-1 ring-white/45 hover:bg-white/10 hover:text-white sm:h-12 sm:px-5 sm:text-base"
        >
          {t("sellHarvest")}
        </Button>
      </div>
    </motion.div>
  );
}
