import { HeroSection } from "@/components/home/hero/HeroSection";
import { HowItWorksSection } from "@/components/home/how-it-works/HowItWorksSection";
import { CropsInSeasonSection } from "@/components/home/crops-in-season/CropsInSeasonSection";
import { FieldsToTableSection } from "@/components/home/fields-to-table/FieldsToTableSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <HowItWorksSection />
      <CropsInSeasonSection />
      <FieldsToTableSection />
    </>
  );
}
