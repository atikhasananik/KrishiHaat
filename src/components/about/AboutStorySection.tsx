import Image from "next/image";
import { useTranslations } from "next-intl";
import { Reveal } from "./Reveal";

export function AboutStorySection() {
  const t = useTranslations("about");
  return (
    <section aria-labelledby="about-story-heading" className="bg-card">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-16 md:px-6 lg:grid-cols-2 lg:gap-16 lg:py-24 xl:px-8">
        <Reveal>
          <figure className="group relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-brand-900/10">
            <Image
              src="/images/crops/rice.webp"
              alt={t("storyAlt")}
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
            {t("storyTitle")}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">
            {t("storyParagraph1")}
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            {t("storyParagraph2")}
          </p>

          <div className="mt-8 border-l-2 border-brand-700 pl-5">
            <p className="font-display text-4xl leading-none font-semibold tracking-tight text-brand-900">
              3–4
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t("intermediaries")}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
