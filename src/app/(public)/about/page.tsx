import type { Metadata } from "next";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutProcessSection } from "@/components/about/AboutProcessSection";
import { AboutStorySection } from "@/components/about/AboutStorySection";
import { BenefitsSection } from "@/components/about/BenefitsSection";
import { ClosingCtaSection } from "@/components/about/ClosingCtaSection";
import { MissionVisionSection } from "@/components/about/MissionVisionSection";
import { StakeholdersSection } from "@/components/about/StakeholdersSection";

export const metadata: Metadata = {
  title: "About KrishiHaat",
  description:
    "Learn how KrishiHaat connects buyers with verified farming groups through a harvest pre-order marketplace.",
};

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutStorySection />
      <MissionVisionSection />
      <AboutProcessSection />
      <StakeholdersSection />
      <BenefitsSection />
      <ClosingCtaSection />
    </>
  );
}
