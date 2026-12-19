import { DISTRICTS } from "@/lib/districts";

export interface ProfileValues {
  name: string;
  image: string;
  phone: string;
  district: string;
  address: string;
  farmName: string;
}

export type ProfileErrors = Partial<Record<keyof ProfileValues, string>>;

const BD_PHONE = /^(?:\+?880|0)1[3-9]\d{8}$/;

/** Pure profile validation (extracted unchanged from ProfileForm). */
export function validateProfile(values: ProfileValues, role: string): ProfileErrors {
  const next: ProfileErrors = {};
    if (!values.name.trim()) next.name = "Name is required.";
    else if (values.name.trim().length < 2)
      next.name = "Enter at least 2 characters.";

    const phone = values.phone.trim();
    if (phone && !BD_PHONE.test(phone.replace(/[\s-]/g, "")))
      next.phone = "Use a Bangladeshi mobile number, e.g. 01712345678.";

    const image = values.image.trim();
    if (image && !/^(\/[^/\s]\S*|https?:\/\/\S+)$/i.test(image))
      next.image =
        "Enter a valid http(s) image URL or a same-site path (e.g. /images/crops/mango.webp). Leave empty to remove your picture.";

    if (values.district && !(DISTRICTS as readonly string[]).includes(values.district))
      next.district = "Choose a district from the list.";

    if (role === "operator" && !values.farmName.trim())
      next.farmName = "Farm/Group name is required.";

    return next;
}
