import { apiFetch, publicFetch } from "./client";

export const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export type CropCategory = (typeof CROP_CATEGORIES)[number];

export interface Crop {
  _id: string;
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface CropInput {
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
  isActive?: boolean;
}

export function listActiveCrops() {
  return publicFetch<Crop[]>("/crops");
}

export function listAdminCrops() {
  return apiFetch<Crop[]>("/admin/crops");
}

export function createCrop(input: CropInput) {
  return apiFetch<Crop>("/crops", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateCrop(id: string, input: Partial<CropInput>) {
  return apiFetch<Crop>(`/crops/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteCrop(id: string) {
  return apiFetch<{ deleted: boolean }>(`/crops/${id}`, { method: "DELETE" });
}
