import { ShieldCheck, ShoppingBag, Sprout } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function StakeholdersSection() {
  const t = useTranslations("about");
  const stakeholders = [
    {
      title: t("buyers"),
      description: t("buyersDescription"),
      Icon: ShoppingBag,
      responsibilities: t.raw("buyerResponsibilities") as string[],
    },
    {
      title: t("operators"),
      description: t("operatorsDescription"),
      Icon: Sprout,
      responsibilities: t.raw("operatorResponsibilities") as string[],
    },
    {
      title: t("admins"),
      description: t("adminsDescription"),
      Icon: ShieldCheck,
      responsibilities: t.raw("adminResponsibilities") as string[],
    },
  ];
  return (
    <section aria-labelledby="stakeholders-heading" className="bg-card">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <Reveal>
          <SectionHeading
            id="stakeholders-heading"
            title={t("stakeholdersTitle")}
            description={t("stakeholdersDescription")}
          />
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {stakeholders.map(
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
