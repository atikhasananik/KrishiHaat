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

export interface ProfileValidationMessages {
  nameRequired: string;
  nameTooShort: string;
  phoneInvalid: string;
  imageInvalid: string;
  districtInvalid: string;
  farmNameRequired: string;
}

const BD_PHONE = /^(?:\+?880|0)1[3-9]\d{8}$/;

export function validateProfile(
  values: ProfileValues,
  role: string,
  messages: ProfileValidationMessages,
): ProfileErrors {
  const next: ProfileErrors = {};
  if (!values.name.trim()) next.name = messages.nameRequired;
  else if (values.name.trim().length < 2) next.name = messages.nameTooShort;

  const phone = values.phone.trim();
  if (phone && !BD_PHONE.test(phone.replace(/[\s-]/g, "")))
    next.phone = messages.phoneInvalid;

  const image = values.image.trim();
  if (image && !/^(\/[^/\s]\S*|https?:\/\/\S+)$/i.test(image))
    next.image = messages.imageInvalid;

  if (
    values.district &&
    !(DISTRICTS as readonly string[]).includes(values.district)
  )
    next.district = messages.districtInvalid;

  if (role === "operator" && !values.farmName.trim())
    next.farmName = messages.farmNameRequired;

  return next;
}
