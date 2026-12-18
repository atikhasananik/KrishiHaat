import type { Batch, BatchInput, Crop } from "@/lib/api";

export type FieldErrors = Record<string, string>;

/** Raw form field values (strings exactly as typed/selected). */
export interface BatchFormValues {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: string;
  minOrderKg: string;
  pricePerKg: string;
  deliveryCharge: string;
}

/**
 * Pure batch-form validation + payload building (extracted unchanged
 * from BatchForm). Mirrors the server rules for UX; the server remains
 * authoritative. Returns payload only when there are no errors.
 */
export function validateBatchForm(
  values: BatchFormValues,
  { crops, initial }: { crops: Crop[] | null; initial?: Batch | null },
): { errors: FieldErrors; payload: BatchInput | null } {
  const editing = !!initial;
  const {
    cropId,
    title,
    description,
    image,
    district,
    harvestDate,
    totalKg,
    minOrderKg,
    pricePerKg,
    deliveryCharge,
  } = values;

    const next: FieldErrors = {};
    const activeCrop = crops?.some((crop) => crop._id === cropId);
    if (!cropId) next.cropId = "Choose a crop.";
    else if (!activeCrop)
      next.cropId = "Choose an active crop from the list.";

    if (!title.trim()) next.title = "Title is required.";
    if (!description.trim()) next.description = "Description is required.";

    // The image value only ever holds a backend-returned ImgBB URL
    // (upload component) or the batch's existing hosted URL (edit).
    if (!image.trim()) next.image = "Upload a harvest image first.";
    else if (!/^https?:\/\/\S+$/i.test(image.trim()))
      next.image = "Uploaded image link is invalid. Please upload again.";

    if (!district) next.district = "Choose the harvest district.";

    const harvest = new Date(`${harvestDate}T00:00:00`);
    if (!harvestDate || Number.isNaN(harvest.getTime()))
      next.harvestDate = "Choose a harvest date.";
    else if (harvest.getTime() <= Date.now())
      next.harvestDate = "Harvest date must be in the future.";

    const kg = Number(totalKg);
    if (!Number.isInteger(kg) || kg <= 0)
      next.totalKg = "Enter a positive whole number of kg.";

    const minKg = Number(minOrderKg);
    if (!Number.isInteger(minKg) || minKg <= 0)
      next.minOrderKg = "Enter a positive whole number of kg.";
    else if (Number.isInteger(kg) && minKg > kg)
      next.minOrderKg = "Minimum order cannot exceed total kg.";

    const price = Number(pricePerKg);
    if (!Number.isFinite(price) || price <= 0)
      next.pricePerKg = "Enter a positive price.";

    if (editing && initial && Number.isInteger(kg) && kg < initial.soldKg)
      next.totalKg = `Cannot be below the ${initial.soldKg} kg already sold.`;

    const delivery = Number(deliveryCharge);
    if (!Number.isFinite(delivery) || delivery <= 0)
      next.deliveryCharge = "Enter a positive delivery charge.";

  if (Object.keys(next).length > 0) return { errors: next, payload: null };

    const payload: BatchInput = {
      cropId,
      title: title.trim(),
      description: description.trim(),
      image: image.trim(),
      district,
      harvestDate: harvest.toISOString(),
      totalKg: kg,
      minOrderKg: minKg,
      pricePerKg: Math.round(price * 100) / 100,
      deliveryCharge: Math.round(delivery * 100) / 100,
    };

  return { errors: next, payload };
}
