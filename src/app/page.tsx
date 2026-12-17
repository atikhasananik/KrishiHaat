import { HeroSection } from "@/components/home/hero/HeroSection";
import { HowItWorksSection } from "@/components/home/how-it-works/HowItWorksSection";
import { CropsInSeasonSection } from "@/components/home/crops-in-season/CropsInSeasonSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <HowItWorksSection />
      <CropsInSeasonSection />
    </>
  );
}
