"use client";

import Link from "next/link";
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
      <div className="h-[335px] lg:h-[355px]">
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
              {slide.kicker}
            </p>
            <h1 className="font-display mt-4 max-w-[16ch] text-[clamp(2.375rem,4.5vw+1rem,5.5rem)] leading-[1.02] font-bold tracking-[-0.02em] text-cream">
              {slide.heading}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-cream/85 lg:text-lg">
              {slide.subheading}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <form
        action="/batches"
        method="get"
        role="search"
        className="mt-7 flex max-w-xl gap-2"
      >
        <label htmlFor="hero-search" className="sr-only">
          Search harvests
        </label>
        <input
          id="hero-search"
          name="search"
          type="search"
          placeholder="Search harvests…"
          className="h-12 min-w-0 flex-1 rounded-lg border border-white/50 bg-white/95 px-4 text-base text-ink placeholder:text-muted-foreground focus:border-white focus:ring-2 focus:ring-white/60 focus:outline-none"
        />
        <Button
          type="submit"
          className="h-12 shrink-0 bg-leaf px-5 text-base text-ink hover:bg-leaf/90"
        >
          <Search aria-hidden className="size-4" />
          Search
        </Button>
      </form>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button
          render={<Link href="/batches" />}
          className="h-12 bg-leaf px-6 text-base text-ink hover:bg-leaf/90"
        >
          Browse Harvests
        </Button>
        <Button
          variant="ghost"
          render={<Link href="/register" />}
          className="h-12 px-5 text-base font-semibold text-white ring-1 ring-white/45 hover:bg-white/10 hover:text-white"
        >
          Sell Your Harvest
        </Button>
      </div>
    </motion.div>
  );
}
