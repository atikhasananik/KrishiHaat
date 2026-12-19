import Image from "next/image";
import { Reveal } from "./Reveal";

export function AboutStorySection() {
  return (
    <section aria-labelledby="about-story-heading" className="bg-white">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-16 md:px-6 lg:grid-cols-2 lg:gap-16 lg:py-24 xl:px-8">
        <Reveal>
          <figure className="group relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-brand-900/10">
            <Image
              src="/images/crops/rice.webp"
              alt="A farmer harvesting rice in a field"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
            />
          </figure>
        </Reveal>

        <Reveal delay={0.06}>
          <h2
            id="about-story-heading"
            className="font-display max-w-xl text-3xl leading-tight font-semibold tracking-[-0.02em] text-brand-900 sm:text-4xl"
          >
            Good Harvests Deserve a Better Journey.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">
            In Bangladesh, produce can pass through three to four middlemen
            before reaching a city buyer. That distance can mean lower returns
            for farmers, higher prices for buyers, and less clarity about where
            produce comes from or when a harvest will be ready.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            KrishiHaat moves the connection closer to harvest. Verified
            operators representing farming groups publish upcoming batches
            before picking. Buyers can see the crop, district, harvest date,
            price, and available quantity, then pre-order by kilogram.
          </p>

          <div className="mt-8 border-l-2 border-brand-700 pl-5">
            <p className="font-display text-4xl leading-none font-semibold tracking-tight text-brand-900">
              3–4
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              intermediaries can sit between a farm and a city buyer in the
              problem described in the project brief.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
