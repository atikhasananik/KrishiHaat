import type { CropCategory, CropInput } from "@/lib/api";

/** Raw crop form field values (category is selected separately). */
export interface CropFormValues {
  name: string;
  image: string;
  season: string;
  description: string;
}

/** Pure crop validation + payload building (extracted unchanged from CropFormDialog). */
export function validateCropForm(
  values: CropFormValues,
  category: CropCategory,
  messages: {
    nameRequired: string;
    imageRequired: string;
    imageInvalid: string;
    seasonRequired: string;
    descriptionRequired: string;
  },
): { errors: Record<string, string>; input: CropInput | null } {
  const { name, image, season, description } = values;

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = messages.nameRequired;
    if (!image.trim()) nextErrors.image = messages.imageRequired;
    else if (!/^(\/[^/\s]\S*|https?:\/\/\S+)$/i.test(image.trim()))
      nextErrors.image = messages.imageInvalid;
    if (!season.trim()) nextErrors.season = messages.seasonRequired;
    if (!description.trim())
      nextErrors.description = messages.descriptionRequired;
  if (Object.keys(nextErrors).length > 0) return { errors: nextErrors, input: null };

    const input: CropInput = {
      name: name.trim(),
      category,
      image: image.trim(),
      season: season.trim(),
      description: description.trim(),
    };

  return { errors: nextErrors, input };
}
