/** Browser image normalisation for ImgBB uploads (extracted from
 *  ImageUploadField unchanged; requires DOM/canvas APIs). */

/** ImgBB rejects very large dimensions (and CMYK JPEGs); normalise in-browser. */
const MAX_EDGE_PX = 1920;

/**
 * Draws the image to a canvas (longest edge capped at MAX_EDGE_PX) and
 * re-encodes as RGB JPEG — this converts CMYK→RGB, downsizes phone
 * photos ImgBB would reject, and strips EXIF, all natively.
 */
export async function normalizeToJpeg(file: File): Promise<File> {
  let source: ImageBitmap | HTMLImageElement;
  try {
    source = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    const url = URL.createObjectURL(file);
    try {
      source = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("unreadable"));
        img.src = url;
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  const width =
    source instanceof HTMLImageElement
      ? source.naturalWidth
      : source.width;
  const height =
    source instanceof HTMLImageElement
      ? source.naturalHeight
      : source.height;
  const scale = Math.min(1, MAX_EDGE_PX / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  if (source instanceof ImageBitmap) source.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  if (!blob) throw new Error("encode failed");
  return new File([blob], "image.jpg", { type: "image/jpeg" });
}
