import type { Metadata } from "next";
import { HeroSection } from "@/components/home/hero/HeroSection";
import { OpenHarvestBatchesSection } from "@/components/home/open-harvest-batches/OpenHarvestBatchesSection";
import { HowItWorksSection } from "@/components/home/how-it-works/HowItWorksSection";
import { CropsInSeasonSection } from "@/components/home/crops-in-season/CropsInSeasonSection";
import { FieldsToTableSection } from "@/components/home/fields-to-table/FieldsToTableSection";
import { BuyerTestimonialsSection } from "@/components/home/buyer-testimonials/BuyerTestimonialsSection";
import { FaqSection } from "@/components/home/faq/FaqSection";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("home");
  return buildPageMetadata({
    title: t("metadataTitle"),
    absoluteTitle: true,
    description: t("metadataDescription"),
    path: "/",
  });
}

export default function Home() {
  return (
    <>
      <HeroSection />
      <OpenHarvestBatchesSection />
      <HowItWorksSection />
      <CropsInSeasonSection />
      <FieldsToTableSection />
      <BuyerTestimonialsSection />
      <FaqSection />
    </>
  );
}
