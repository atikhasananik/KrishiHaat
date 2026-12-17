export interface JourneyStageData {
  id: string;
  number: string;
  title: string;
  description: string;
  image: string;
  alt: string;
}

/**
 * Farm-side journey stages (the buyer's process lives in How It Works).
 * Images reuse existing project assets — see DESIGN-DIRECTION §24 for
 * provenance/licence notes per file.
 */
export const JOURNEY_STAGES: JourneyStageData[] = [
  {
    id: "growing",
    number: "01",
    title: "Growing with Care",
    description: "Local farmers nurture crops throughout the growing season.",
    image: "/images/hero/hero-field-rows.webp",
    alt: "Rows of lush green crops stretching toward misty hills at sunrise",
  },
  {
    id: "harvest",
    number: "02",
    title: "Harvest Time",
    description: "Products are harvested when they are ready.",
    image: "/images/krishihaat-hero.webp",
    alt: "Wicker basket overflowing with freshly harvested vegetables",
  },
  {
    id: "preparation",
    number: "03",
    title: "Quality Preparation",
    description: "Harvested products are prepared for customer orders.",
    image: "/images/hero/hero-produce-flatlay.webp",
    alt: "Freshly harvested vegetables arranged on a wooden table",
  },
  {
    id: "delivered",
    number: "04",
    title: "Delivered Fresh",
    description:
      "Your order begins its journey from the farm to your doorstep.",
    image: "/images/journey/delivered-fresh.webp",
    alt: "Crates of freshly harvested vegetables packed in a field, ready to go",
  },
];
