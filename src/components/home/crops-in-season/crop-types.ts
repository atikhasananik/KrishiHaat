/**
 * Card shape for the homepage "Crops in Season" section, fed by the
 * public crops API (GET /api/v1/crops) — the same documents the admin
 * crops section manages. Fields the API/schema does not carry
 * (priceFrom, preorder status) are optional and simply not rendered.
 */

export type CropPreorderStatus = "preorder-open" | "coming-soon";

export interface SeasonalCrop {
  id: string;
  name: string;
  category: string;
  image: string;
  alt: string;
  /** e.g. "Harvests Jun–Jul" — optional, rendered only when present. */
  harvestPeriod?: string;
  /** Lowest price per kg in BDT — optional, from live batch data only. */
  pricePerKgFrom?: number;
  /** Optional preorder chip; derived from live batches when available. */
  status?: CropPreorderStatus;
  district?: string;
  farmerName?: string;
  href: string;
}
