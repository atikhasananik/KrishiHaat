"use client";

import * as React from "react";
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
  TriangleAlert,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/api";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
/** ImgBB rejects very large dimensions (and CMYK JPEGs); normalise in-browser. */
const MAX_EDGE_PX = 1920;

/**
 * Draws the image to a canvas (longest edge capped at MAX_EDGE_PX) and
 * re-encodes as RGB JPEG — this converts CMYK→RGB, downsizes phone
 * photos ImgBB would reject, and strips EXIF, all natively.
 */
async function normalizeToJpeg(file: File): Promise<File> {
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

type UploadStatus = "idle" | "uploading" | "done" | "error";

/**
 * Image upload: file → backend → ImgBB. The value handed to the
 * form is always the backend-returned URL; the local preview object URL
 * is display-only and never submitted. Replacing a file clears the
 * previous URL until the new upload succeeds.
 */
export function ImageUploadField({
  uploadedUrl,
  onUploadedUrlChange,
  onUploadingChange,
  error,
  label = "Image",
  required = false,
  upload,
}: {
  uploadedUrl: string;
  onUploadedUrlChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  error?: string;
  label?: string;
  /** Shows the required asterisk; leave off for optional fields (profile picture). */
  required?: boolean;
  upload: (file: File) => Promise<{ url: string }>;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [status, setStatus] = React.useState<UploadStatus>(
    uploadedUrl ? "done" : "idle",
  );
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [localFile, setLocalFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [dragOver, setDragOver] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  const revokePreview = React.useCallback((url: string | null) => {
    if (url) URL.revokeObjectURL(url);
  }, []);

  React.useEffect(() => {
    return () => revokePreview(previewUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startUpload = React.useCallback(
    async (file: File) => {
      setStatus("uploading");
      setUploadError(null);
      onUploadingChange?.(true);
      try {
        let url: string | undefined;
        let lastError: unknown;
        // ImgBB intermittently 400s valid files under load; one spaced
        // retry covers most transient rejections (502s only).
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            url = (await upload(file)).url;
            break;
          } catch (uploadErr) {
            lastError = uploadErr;
            const status = uploadErr instanceof ApiError ? uploadErr.status : 0;
            if (status !== 502 || attempt === 1) throw uploadErr;
            await new Promise((resolve) => setTimeout(resolve, 1500));
          }
        }
        if (!url) throw lastError ?? new Error("upload failed");
        onUploadedUrlChange(url);
        setStatus("done");
      } catch (uploadErr) {
        setStatus("error");
        setUploadError(
          uploadErr instanceof ApiError
            ? uploadErr.message
            : "Image upload failed. Please try again.",
        );
      } finally {
        onUploadingChange?.(false);
      }
    },
    [onUploadedUrlChange, onUploadingChange, upload],
  );

  const acceptFile = React.useCallback(
    (file: File | undefined) => {
      if (!file) return;
      if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
        setStatus("error");
        setUploadError("Only JPEG, PNG or WEBP images are accepted.");
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setStatus("error");
        setUploadError("Image is too large. Maximum size is 5 MB.");
        return;
      }

      // Replacing: the old URL must not survive into the next submit.
      onUploadedUrlChange("");
      setPreviewUrl((previous) => {
        revokePreview(previous);
        return URL.createObjectURL(file);
      });
      setFileName(file.name);
      setStatus("uploading");
      setUploadError(null);
      void (async () => {
        let toUpload: File;
        try {
          toUpload = await normalizeToJpeg(file);
        } catch {
          // Decode failed in this browser (e.g. HEIC): try the original
          // file — the server/ImgBB may still accept it.
          toUpload = file;
        }
        setLocalFile(toUpload);
        await startUpload(toUpload);
      })();
    },
    [onUploadedUrlChange, revokePreview, startUpload],
  );

  const handleRemove = () => {
    onUploadedUrlChange("");
    setPreviewUrl((previous) => {
      revokePreview(previous);
      return null;
    });
    setLocalFile(null);
    setFileName(null);
    setUploadError(null);
    setStatus("idle");
    if (inputRef.current) inputRef.current.value = "";
  };

  const shownPreview = previewUrl ?? (uploadedUrl || null);
  const busy = status === "uploading";

  return (
    <div className="mb-5">
      <span className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required ? (
          <span aria-hidden className="text-destructive">
            {" "}
            *
          </span>
        ) : null}
      </span>

      <input
        ref={inputRef}
        id="batchImageFile"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        disabled={busy}
        onChange={(event) => {
          acceptFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      {shownPreview ? (
        <div className="overflow-hidden rounded-xl border border-line">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shownPreview}
            alt="Image preview"
            className="aspect-[16/9] w-full bg-sand object-cover"
          />
          <div className="flex flex-wrap items-center gap-2 bg-white px-3 py-2.5">
            {status === "done" ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-700">
                <CheckCircle2 aria-hidden className="size-4" />
                {fileName ?? "Image uploaded"}
              </span>
            ) : status === "uploading" ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Loader2 aria-hidden className="size-4 animate-spin motion-reduce:animate-none" />
                Uploading{fileName ? ` ${fileName}` : ""}…
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive">
                <TriangleAlert aria-hidden className="size-4" />
                Upload failed
              </span>
            )}
            <span className="ml-auto flex gap-1.5">
              {status === "error" && localFile ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1 text-[11px]"
                  onClick={() => void startUpload(localFile)}
                >
                  <RefreshCw aria-hidden className="size-3" />
                  Retry
                </Button>
              ) : null}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 gap-1 text-[11px]"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
              >
                <Upload aria-hidden className="size-3" />
                Replace
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 gap-1 text-[11px] text-destructive hover:text-destructive"
                disabled={busy}
                onClick={handleRemove}
              >
                <Trash2 aria-hidden className="size-3" />
                Remove
              </Button>
            </span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            acceptFile(event.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-white px-4 py-8 text-center transition-colors focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none",
            dragOver
              ? "border-brand-700 bg-brand-100/50"
              : "border-line hover:border-brand-700/50",
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-brand-100">
            <ImagePlus aria-hidden className="size-5 text-brand-900" strokeWidth={1.7} />
          </span>
          <span className="text-sm font-medium text-ink">
            Drop an image here, or click to choose
          </span>
          <span className="text-xs text-muted-foreground">
            JPEG, PNG or WEBP — up to 5 MB. JPEG photos upload most reliably.
          </span>
        </button>
      )}

      {status === "error" && uploadError ? (
        <p role="alert" className="mt-1.5 text-xs text-destructive">
          {uploadError}
        </p>
      ) : error ? (
        <p role="alert" className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      ) : (
        <p className="mt-1.5 text-xs text-muted-foreground">
          The image is uploaded securely and its hosted link is saved.
        </p>
      )}
    </div>
  );
}
