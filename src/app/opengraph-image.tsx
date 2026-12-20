import {
  renderSocialImage,
  socialImageAlt,
  socialImageContentType,
  socialImageSize,
} from "@/lib/seo/social-image";

export const alt = socialImageAlt;
export const size = socialImageSize;
export const contentType = socialImageContentType;

export default async function OpengraphImage() {
  return renderSocialImage();
}
