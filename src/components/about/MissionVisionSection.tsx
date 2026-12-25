import { Compass, Sprout } from "lucide-react";
import { useTranslations } from "next-intl";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function MissionVisionSection() {
  const t = useTranslations("about");
  const purposes = [
    { title: t("mission"), description: t("missionDescription"), Icon: Sprout },
    { title: t("vision"), description: t("visionDescription"), Icon: Compass },
  ];
  return (
    <section
      aria-labelledby="purpose-heading"
      className="bg-brand-950 text-cream"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <Reveal>
          <SectionHeading
            id="purpose-heading"
            title={t("purposeTitle")}
            description={t("purposeDescription")}
            tone="light"
          />
        </Reveal>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 sm:gap-12">
          {purposes.map(({ title, description, Icon }, index) => (
            <Reveal key={title} delay={index * 0.06}>
              <article className="h-full border-t border-cream/20 pt-6">
                <Icon
                  aria-hidden
                  className="size-7 text-cream/80"
                  strokeWidth={1.7}
                />
                <h3 className="font-display mt-5 text-2xl font-semibold text-cream">
                  {title}
                </h3>
                <p className="mt-3 max-w-lg text-base leading-relaxed text-cream/75">
                  {description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
