import {
  BadgeCheck,
  ClipboardCheck,
  CreditCard,
  MapPin,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const BENEFITS: {
  title: string;
  description: string;
  Icon: LucideIcon;
}[] = [
  {
    title: "Closer to the source",
    description:
      "See the farm and district associated with an upcoming harvest batch.",
    Icon: Sprout,
  },
  {
    title: "Plan around a harvest",
    description:
      "Reserve produce before it is picked, based on the batch’s harvest date.",
    Icon: ClipboardCheck,
  },
  {
    title: "Know the batch details",
    description:
      "Review crop, location, harvest date, price per kilogram, and availability.",
    Icon: MapPin,
  },
  {
    title: "Verified operators",
    description:
      "Operators are verified by platform administration before they can publish batches.",
    Icon: BadgeCheck,
  },
  {
    title: "Payment validation",
    description:
      "SSLCommerz payments are validated before the order is confirmed.",
    Icon: CreditCard,
  },
  {
    title: "Order status updates",
    description:
      "Follow an order as its batch moves through dispatch and delivery.",
    Icon: ClipboardCheck,
  },
];

export function BenefitsSection() {
  return (
    <section aria-labelledby="benefits-heading" className="bg-cream">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <Reveal>
          <SectionHeading
            id="benefits-heading"
            title="Why choose KrishiHaat?"
            description="Clear information and a pre-order flow bring buyers and farming communities closer to the same harvest."
          />
        </Reveal>

        <div className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map(({ title, description, Icon }, index) => (
            <Reveal key={title} delay={(index % 3) * 0.05}>
              <article className="h-full border-t border-line py-6">
                <Icon
                  aria-hidden
                  className="size-5 text-brand-700"
                  strokeWidth={1.8}
                />
                <h3 className="font-display mt-4 text-lg font-semibold text-brand-900">
                  {title}
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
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
