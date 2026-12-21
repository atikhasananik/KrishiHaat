import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Reveal } from "./Reveal";

export function AboutHero() {
  return (
    <section aria-labelledby="about-title" className="bg-background">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-14 sm:py-16 md:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:py-24 xl:px-8">
        <Reveal>
          <p className="text-sm font-semibold text-brand-700">
            Our story at KrishiHaat
          </p>
          <h1
            id="about-title"
            className="font-display mt-4 max-w-[13ch] text-4xl leading-[1.12] font-semibold tracking-[-0.03em] text-brand-900 sm:text-5xl lg:text-[3.5rem] xl:text-6xl"
          >
            Bringing the Harvest Closer to Home.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg sm:leading-8">
            KrishiHaat connects verified farming communities directly with
            buyers through a harvest pre-order marketplace. Discover upcoming
            harvests, reserve what you need, and buy closer to the source.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              render={<Link href="/batches" />}
              className="min-h-11 px-5"
            >
              Explore harvests
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<Link href="#how-it-works" />}
              className="min-h-11 px-5"
            >
              How it works
            </Button>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="lg:translate-y-5">
          <figure className="group relative aspect-[16/10] overflow-hidden rounded-3xl ring-1 ring-brand-900/10 md:aspect-[4/3]">
            <Image
              src="/images/krishihaat-hero.webp"
              alt="A farmer holding a basket of freshly harvested vegetables"
              fill
              preload
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
            />
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
