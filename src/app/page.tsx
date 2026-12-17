import { HeroSection } from "@/components/home/hero/HeroSection";
import { HowItWorksSection } from "@/components/home/how-it-works/HowItWorksSection";
import { CropsInSeasonSection } from "@/components/home/crops-in-season/CropsInSeasonSection";
import { FieldsToTableSection } from "@/components/home/fields-to-table/FieldsToTableSection";
import { BuyerTestimonialsSection } from "@/components/home/buyer-testimonials/BuyerTestimonialsSection";
import { FaqSection } from "@/components/home/faq/FaqSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <HowItWorksSection />
      <CropsInSeasonSection />
      <FieldsToTableSection />
      <BuyerTestimonialsSection />
      <FaqSection />
    </>
  );
}
