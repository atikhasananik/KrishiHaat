import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Reveal } from "./Reveal";

export function ClosingCtaSection() {
  return (
    <section aria-labelledby="closing-cta-heading" className="bg-brand-950">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-16 md:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24 xl:px-8">
        <Reveal>
          <h2
            id="closing-cta-heading"
            className="font-display max-w-xl text-3xl leading-tight font-semibold tracking-[-0.02em] text-cream sm:text-4xl lg:text-5xl"
          >
            Be Closer to Every Harvest.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-cream/75 sm:text-lg">
            Discover upcoming harvests, connect with farming communities, and
            make your next purchase closer to the source.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              render={<Link href="/batches" />}
              className="min-h-11 bg-background px-5 text-brand-900 hover:bg-card"
            >
              Explore harvests
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<Link href="/register" />}
              className="min-h-11 border-cream/40 bg-transparent px-5 text-cream hover:bg-cream/10 hover:text-cream"
            >
              Join KrishiHaat
            </Button>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="group relative aspect-[16/10] overflow-hidden rounded-2xl ring-1 ring-cream/15">
            <Image
              src="/images/crops/mango.webp"
              alt=""
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
