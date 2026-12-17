// ─────────────────────────────────────────────────────────────────────────────
// TEMPORARY MOCK DATA — LOCAL DEVELOPMENT ONLY
// No crops API exists yet (server is a stub). Every value below is a
// placeholder invented for layout/dev purposes and must NOT be treated as
// real business data. When the crops/batches API lands, delete this file
// and feed real data into CropsInSeasonSection as a prop instead
// (see DESIGN-DIRECTION §27 C16).
// ─────────────────────────────────────────────────────────────────────────────

export type CropPreorderStatus = "preorder-open" | "coming-soon";

export interface SeasonalCrop {
  id: string;
  name: string;
  category: string;
  image: string;
  alt: string;
  /** e.g. "Harvests Jun–Jul" — optional, rendered only when present. */
  harvestPeriod?: string;
  /** Lowest mock price per kg in BDT — optional. */
  pricePerKgFrom?: number;
  status: CropPreorderStatus;
  /** Future API fields — render only when the API provides real values. */
  district?: string;
  farmerName?: string;
  /** Real route target: filtered listing (exists once /batches is built). */
  href: string;
}

export const SEASONAL_CROPS_MOCK: SeasonalCrop[] = [
  {
    id: "mango",
    name: "Mango",
    category: "Fruit",
    image: "/images/crops/mango.webp",
    alt: "Basket of ripe yellow mangoes picked in an orchard",
    harvestPeriod: "Harvests Jun–Jul",
    pricePerKgFrom: 120,
    status: "preorder-open",
    href: "/batches?category=Fruit",
  },
  {
    id: "seasonal-vegetables",
    name: "Seasonal Vegetables",
    category: "Vegetable",
    image: "/images/crops/vegetables.webp",
    alt: "Fresh vegetables including tomatoes, cucumbers and eggplants at a market stall",
    harvestPeriod: "Year-round harvests",
    pricePerKgFrom: 80,
    status: "preorder-open",
    href: "/batches?category=Vegetable",
  },
  {
    id: "aromatic-rice",
    name: "Aromatic Rice",
    category: "Rice & Grain",
    image: "/images/crops/rice.webp",
    alt: "Farmer holding a sheaf of harvested rice in a paddy field",
    harvestPeriod: "Harvests Nov–Dec",
    pricePerKgFrom: 85,
    status: "coming-soon",
    href: "/batches?category=Rice%20%26%20Grain",
  },
  {
    id: "river-fish",
    name: "River Fish",
    category: "Fish",
    image: "/images/crops/fish.webp",
    alt: "Rows of freshly caught fish arranged on a market board",
    harvestPeriod: "Catch season Jun–Sep",
    pricePerKgFrom: 450,
    status: "preorder-open",
    href: "/batches?category=Fish",
  },
  {
    id: "pure-honey",
    name: "Pure Honey",
    category: "Honey & Dairy",
    image: "/images/crops/honey.webp",
    alt: "Glass jar of golden honey with a piece of honeycomb",
    harvestPeriod: "Collection Jan–Mar",
    pricePerKgFrom: 900,
    status: "preorder-open",
    href: "/batches?category=Honey%20%26%20Dairy",
  },
  {
    id: "ground-spices",
    name: "Ground Spices",
    category: "Spice",
    image: "/images/crops/spices.webp",
    alt: "Colourful ground spices in clay bowls at a market stall",
    harvestPeriod: "Harvests Feb–Apr",
    pricePerKgFrom: 300,
    status: "coming-soon",
    href: "/batches?category=Spice",
  },
];
