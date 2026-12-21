import { ShieldCheck, ShoppingBag, Sprout } from "lucide-react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const STAKEHOLDERS = [
  {
    title: "Buyers",
    description:
      "Discover upcoming harvests and order produce closer to its source.",
    Icon: ShoppingBag,
    responsibilities: [
      "Compare crops, districts, dates, and prices.",
      "Pre-order quantities by kilogram and pay online.",
      "Track orders and review payment history.",
    ],
  },
  {
    title: "Farm operators",
    description:
      "Represent farming groups and make upcoming harvests visible to buyers.",
    Icon: Sprout,
    responsibilities: [
      "Complete platform verification before publishing batches.",
      "Manage batch details, quantities, and pricing.",
      "Follow orders through fulfilment.",
    ],
  },
  {
    title: "Platform administration",
    description:
      "Maintain the platform’s crop information and operator trust gate.",
    Icon: ShieldCheck,
    responsibilities: [
      "Manage the crop catalogue.",
      "Verify farm operators.",
      "Monitor users, batches, and transactions.",
    ],
  },
];

export function StakeholdersSection() {
  return (
    <section aria-labelledby="stakeholders-heading" className="bg-card">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <Reveal>
          <SectionHeading
            id="stakeholders-heading"
            title="A marketplace built around three roles."
            description="Each part of the platform has a clear job in bringing an upcoming harvest to the people who want it."
          />
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {STAKEHOLDERS.map(
            ({ title, description, Icon, responsibilities }, index) => (
              <Reveal key={title} delay={index * 0.05} className="h-full">
                <Card className="h-full rounded-2xl bg-background ring-line/80">
                  <CardContent className="flex h-full flex-col p-6 sm:p-7">
                    <div className="flex size-11 items-center justify-center rounded-full bg-sand text-brand-900">
                      <Icon aria-hidden className="size-5" strokeWidth={1.8} />
                    </div>
                    <h3 className="font-display mt-5 text-xl font-semibold text-brand-900">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                    <ul className="mt-5 space-y-3 border-t border-line pt-5 text-sm leading-relaxed text-brand-900/85">
                      {responsibilities.map((responsibility) => (
                        <li key={responsibility} className="flex gap-2.5">
                          <span
                            aria-hidden
                            className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-700"
                          />
                          <span>{responsibility}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </Reveal>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
