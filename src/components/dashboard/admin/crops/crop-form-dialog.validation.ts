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
): { errors: Record<string, string>; input: CropInput | null } {
  const { name, image, season, description } = values;

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = "Name is required.";
    if (!image.trim()) nextErrors.image = "Image URL is required.";
    else if (!/^(\/[^/\s]\S*|https?:\/\/\S+)$/i.test(image.trim()))
      nextErrors.image =
        "Enter a valid http(s) image URL or a same-site path (e.g. /images/crops/mango.webp).";
    if (!season.trim()) nextErrors.season = "Season is required.";
    if (!description.trim())
      nextErrors.description = "Description is required.";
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
