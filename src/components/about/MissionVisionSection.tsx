import { Compass, Sprout } from "lucide-react";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const PURPOSES = [
  {
    title: "Our mission",
    description:
      "Make farm-to-home trade more direct and transparent by helping farming communities connect with buyers before harvest.",
    Icon: Sprout,
  },
  {
    title: "Our vision",
    description:
      "Build a more connected agricultural marketplace where farmer groups can plan around demand and buyers discover fresh produce closer to its source.",
    Icon: Compass,
  },
];

export function MissionVisionSection() {
  return (
    <section
      aria-labelledby="purpose-heading"
      className="bg-brand-950 text-cream"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <Reveal>
          <SectionHeading
            id="purpose-heading"
            title="A clearer connection, before harvest."
            description="A marketplace shaped around the people who grow food and the people who bring it home."
            tone="light"
          />
        </Reveal>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 sm:gap-12">
          {PURPOSES.map(({ title, description, Icon }, index) => (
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
