import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Homepage hero (WIREFRAMES §3, minimal build): headline, search, CTAs, photo.
 * The live-data chip and trust strip arrive with the batch data/homepage build.
 */
export function Hero() {
  return (
    <section className="bg-cream">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-16 md:px-6 lg:grid-cols-2 lg:py-24 xl:px-8">
        <div className="min-w-0">
          <h1 className="font-display text-[32px] leading-[40px] font-bold tracking-[-0.01em] text-brand-900 lg:text-[40px] lg:leading-[48px]">
            Fresh Harvest, Straight from Farmers to Your Home
          </h1>
          <p className="mt-4 max-w-prose text-base leading-[26px] text-muted-foreground lg:text-lg">
            Paid before harvest, picked after you order — every batch shows its
            farm, district, and harvest date.
          </p>

          <form
            action="/batches"
            method="get"
            className="mt-6 flex gap-2"
            role="search"
          >
            <label htmlFor="hero-search" className="sr-only">
              Search harvests
            </label>
            <input
              id="hero-search"
              name="search"
              type="search"
              placeholder="Search harvests…"
              className="h-12 min-w-0 flex-1 rounded-lg border border-border bg-white px-4 text-base text-ink placeholder:text-muted-foreground focus:border-brand-700 focus:ring-2 focus:ring-brand-700/40 focus:outline-none"
            />
            <Button
              type="submit"
              className="h-12 shrink-0 px-5 text-base"
            >
              <Search aria-hidden className="size-4" />
              Search
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              render={<Link href="/batches" />}
              className="h-12 px-6 text-base"
            >
              Browse Harvests
            </Button>
            <Button
              variant="ghost"
              render={<Link href="/register" />}
              className="h-12 px-5 text-base text-brand-700 hover:bg-brand-100 hover:text-brand-900"
            >
              Sell Your Harvest
            </Button>
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl md:aspect-[16/10] lg:aspect-[4/3]">
          <Image
            src="/images/krishihaat-hero.webp"
            alt="Farmer holding a wicker basket overflowing with freshly harvested vegetables — tomatoes, peppers, cucumbers, leafy greens and carrots — against green foliage"
            fill
            priority
            sizes="(min-width: 1280px) 592px, (min-width: 1024px) 45vw, (min-width: 768px) calc(100vw - 48px), calc(100vw - 32px)"
            className="object-cover object-[55%_50%]"
          />
        </div>
      </div>
    </section>
  );
}
