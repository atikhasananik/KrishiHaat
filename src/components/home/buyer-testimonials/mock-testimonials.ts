// ─────────────────────────────────────────────────────────────────────────────
// TEMPORARY MOCK DATA — DEVELOPMENT ONLY, NEVER PRESENT AS REAL REVIEWS
// No testimonial/review API or model exists yet (ratings are an Optional,
// post-release-gate feature — PRD §13). The quotes, names and districts below
// are invented placeholders to develop the layout. They must be deleted or
// replaced with real, consented buyer stories before any production or
// examiner-facing use (see DESIGN-DIRECTION §27 C18). No ratings are set —
// stars render only when real rating data exists.
// ─────────────────────────────────────────────────────────────────────────────

export interface BuyerTestimonial {
  id: string;
  name: string;
  quote: string;
  district?: string;
  /** Purchased crop/category label, e.g. "Mango". */
  product?: string;
  /** Rendered only when real rating data exists. */
  rating?: number;
  image?: string;
}

export const BUYER_TESTIMONIALS_MOCK: BuyerTestimonial[] = [
  {
    id: "mock-featured",
    name: "Nusrat Jahan",
    quote:
      "I ordered mango in kilograms weeks before the harvest and paid in full. When the harvest date came, I knew exactly which farm it came from — that kind of transparency is rare.",
    district: "Dhaka",
    product: "Mango",
  },
  {
    id: "mock-supporting-1",
    name: "Tanvir Hasan",
    quote:
      "The price breakup was clear before I paid — quantity, price per kilo and delivery charge. No middlemen, and the vegetables actually tasted like they were just picked.",
    district: "Chattogram",
    product: "Seasonal Vegetables",
  },
  {
    id: "mock-supporting-2",
    name: "Sharmin Akter",
    quote:
      "I liked seeing the harvest date and the farmer group on the listing itself. Ordering before harvest made me feel connected to where my food actually comes from.",
    district: "Khulna",
    product: "Aromatic Rice",
  },
];
