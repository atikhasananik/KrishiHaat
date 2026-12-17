"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Static hero copy (unchanged across slides). Entrance animation runs once
 * on mount only — text never re-animates per slide (DESIGN-DIRECTION §22).
 */
export function HeroContent({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.6, ease: "easeOut" }}
      className="min-w-0"
    >
      <h1 className="font-display max-w-[16ch] text-[clamp(2.375rem,4.5vw+1rem,5.5rem)] leading-[1.02] font-bold tracking-[-0.02em] text-white">
        Fresh Harvest, Straight from Farmers to Your Home
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 lg:text-lg">
        Paid before harvest, picked after you order — every batch shows its
        farm, district, and harvest date.
      </p>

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
          className="h-12 shrink-0 bg-white px-5 text-base font-semibold text-brand-900 hover:bg-cream"
        >
          <Search aria-hidden className="size-4" />
          Search
        </Button>
      </form>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button
          render={<Link href="/batches" />}
          className="h-12 bg-white px-6 text-base font-semibold text-brand-900 hover:bg-cream"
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
