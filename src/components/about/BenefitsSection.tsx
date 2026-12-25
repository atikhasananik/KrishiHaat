import {
  BadgeCheck,
  ClipboardCheck,
  CreditCard,
  MapPin,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function BenefitsSection() {
  const t = useTranslations("about");
  const benefits: { title: string; description: string; Icon: LucideIcon }[] = [
    { title: t("benefitCloser"), description: t("benefitCloserDescription"), Icon: Sprout },
    { title: t("benefitPlan"), description: t("benefitPlanDescription"), Icon: ClipboardCheck },
    { title: t("benefitDetails"), description: t("benefitDetailsDescription"), Icon: MapPin },
    { title: t("benefitVerified"), description: t("benefitVerifiedDescription"), Icon: BadgeCheck },
    { title: t("benefitPayment"), description: t("benefitPaymentDescription"), Icon: CreditCard },
    { title: t("benefitStatus"), description: t("benefitStatusDescription"), Icon: ClipboardCheck },
  ];
  return (
    <section aria-labelledby="benefits-heading" className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <Reveal>
          <SectionHeading
            id="benefits-heading"
            title={t("benefitsTitle")}
            description={t("benefitsDescription")}
          />
        </Reveal>

        <div className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map(({ title, description, Icon }, index) => (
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
