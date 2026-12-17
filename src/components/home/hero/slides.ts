export interface HeroSlide {
  id: string;
  /** Same source image for background and foreground layers of this slide. */
  src: string;
  /** Descriptive alt for the foreground image; the background layer is decorative. */
  alt: string;
  bgClassName: string;
  fgClassName: string;
  /** Small leaf-coloured label above the heading. */
  kicker: string;
  heading: string;
  subheading: string;
}

/**
 * Central slide configuration — the single source of truth that keeps the
 * background slider and foreground image synchronized (DESIGN-DIRECTION §8).
 * Derivatives in public/images/hero/ are optimized from src/assates/ originals
 * (owner-provided assets, licence unverified — see DESIGN-DIRECTION §24).
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "field-rows",
    src: "/images/hero/hero-field-rows.webp",
    alt: "Rows of lush green crops stretching toward misty hills at sunrise",
    bgClassName: "object-center",
    fgClassName: "object-center",
    kicker: "From verified farmer groups",
    heading: "Fresh Harvest, Straight from Farmers to Your Home",
    subheading:
      "Paid before harvest, picked after you order — every batch shows its farm, district, and harvest date.",
  },
  {
    id: "farmer-sunrise",
    src: "/images/hero/hero-farmer-sunrise.webp",
    alt: "Farmer crouching in a lush green field placing freshly picked vegetables into a basket at sunrise",
    bgClassName: "object-[30%_50%]",
    fgClassName: "object-[65%_50%]",
    kicker: "Harvested by hand, in season",
    heading: "Picked by hand, straight from the field",
    subheading:
      "Pre-order in kilograms before harvest day, and your share is picked fresh after you order.",
  },
  {
    id: "produce-flatlay",
    src: "/images/hero/hero-produce-flatlay.webp",
    alt: "Fresh organic vegetables — cabbage, tomatoes, carrots, cucumbers and leafy greens — arranged on a wooden table",
    bgClassName: "object-center",
    fgClassName: "object-center",
    kicker: "No middlemen between you and the farm",
    heading: "Farm-gate freshness, fairly priced",
    subheading:
      "Buy directly from farmer groups at a fair price for them, and fresher produce for you — no middlemen in between.",
  },
];

export const HERO_AUTOPLAY_MS = 6000;
