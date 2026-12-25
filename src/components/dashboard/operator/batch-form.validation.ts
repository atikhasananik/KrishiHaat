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

export interface BatchFormValidationMessages {
  chooseCrop: string;
  chooseActiveCrop: string;
  titleRequired: string;
  descriptionRequired: string;
  uploadImage: string;
  invalidImage: string;
  chooseDistrict: string;
  chooseHarvestDate: string;
  futureHarvestDate: string;
  positiveWholeKg: string;
  minimumExceedsTotal: string;
  positivePrice: string;
  belowSoldKg: (soldKg: number) => string;
  positiveDeliveryCharge: string;
}

/**
 * Pure batch-form validation + payload building (extracted unchanged
 * from BatchForm). Mirrors the server rules for UX; the server remains
 * authoritative. Returns payload only when there are no errors.
 */
export function validateBatchForm(
  values: BatchFormValues,
  {
    crops,
    initial,
    messages,
  }: {
    crops: Crop[] | null;
    initial?: Batch | null;
    messages: BatchFormValidationMessages;
  },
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
    if (!cropId) next.cropId = messages.chooseCrop;
    else if (!activeCrop)
      next.cropId = messages.chooseActiveCrop;

    if (!title.trim()) next.title = messages.titleRequired;
    if (!description.trim()) next.description = messages.descriptionRequired;

    // The image value only ever holds a backend-returned ImgBB URL
    // (upload component) or the batch's existing hosted URL (edit).
    if (!image.trim()) next.image = messages.uploadImage;
    else if (!/^https?:\/\/\S+$/i.test(image.trim()))
      next.image = messages.invalidImage;

    if (!district) next.district = messages.chooseDistrict;

    const harvest = new Date(`${harvestDate}T00:00:00`);
    if (!harvestDate || Number.isNaN(harvest.getTime()))
      next.harvestDate = messages.chooseHarvestDate;
    else if (harvest.getTime() <= Date.now())
      next.harvestDate = messages.futureHarvestDate;

    const kg = Number(totalKg);
    if (!Number.isInteger(kg) || kg <= 0)
      next.totalKg = messages.positiveWholeKg;

    const minKg = Number(minOrderKg);
    if (!Number.isInteger(minKg) || minKg <= 0)
      next.minOrderKg = messages.positiveWholeKg;
    else if (Number.isInteger(kg) && minKg > kg)
      next.minOrderKg = messages.minimumExceedsTotal;

    const price = Number(pricePerKg);
    if (!Number.isFinite(price) || price <= 0)
      next.pricePerKg = messages.positivePrice;

    if (editing && initial && Number.isInteger(kg) && kg < initial.soldKg)
      next.totalKg = messages.belowSoldKg(initial.soldKg);

    const delivery = Number(deliveryCharge);
    if (!Number.isFinite(delivery) || delivery <= 0)
      next.deliveryCharge = messages.positiveDeliveryCharge;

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
