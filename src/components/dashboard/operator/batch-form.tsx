"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DistrictSelect } from "@/components/forms/DistrictSelect";
import { ImageUploadField } from "@/components/dashboard/shared/image-upload-field";
import { FormField } from "@/components/forms/FormField";
import { RegisterInput } from "@/components/forms/RegisterInput";
import {
  ApiError,
  createBatch,
  listActiveCrops,
  updateBatch,
  uploadBatchImage,
  type Batch,
  type BatchInput,
  type Crop,
} from "@/lib/api";
import { DISTRICTS } from "@/lib/districts";

type FieldErrors = Record<string, string>;

/**
 * Shared create/edit harvest form. Mirrors the server rules for UX;
 * the server remains authoritative.
 */
export function BatchForm({
  initial,
  onSaved,
  onCancel,
}: {
  initial?: Batch | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const editing = !!initial;

  const [crops, setCrops] = React.useState<Crop[] | null>(null);
  const [cropsError, setCropsError] = React.useState<string | null>(null);

  const [cropId, setCropId] = React.useState(initial?.cropId ?? "");
  const [title, setTitle] = React.useState(initial?.title ?? "");
  const [description, setDescription] = React.useState(
    initial?.description ?? "",
  );
  const [image, setImage] = React.useState(initial?.image ?? "");
  const [imageUploading, setImageUploading] = React.useState(false);
  const [district, setDistrict] = React.useState(initial?.district ?? "");
  const [harvestDate, setHarvestDate] = React.useState(
    initial ? initial.harvestDate.slice(0, 10) : "",
  );
  const [totalKg, setTotalKg] = React.useState(
    initial ? String(initial.totalKg) : "",
  );
  const [minOrderKg, setMinOrderKg] = React.useState(
    initial ? String(initial.minOrderKg) : "",
  );
  const [pricePerKg, setPricePerKg] = React.useState(
    initial ? String(initial.pricePerKg) : "",
  );
  const [deliveryCharge, setDeliveryCharge] = React.useState(
    initial ? String(initial.deliveryCharge) : "",
  );

  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await listActiveCrops();
        if (!cancelled) setCrops(data);
      } catch (error) {
        if (!cancelled) {
          setCropsError(
            error instanceof ApiError
              ? error.message
              : "Could not load the crop list.",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const today = new Date().toISOString().slice(0, 10);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;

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

    setErrors(next);
    if (Object.keys(next).length > 0) return;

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

    setSaving(true);
    try {
      if (editing) {
        await updateBatch(initial._id, payload);
        toast.success("Harvest updated");
      } else {
        await createBatch(payload);
        toast.success("Harvest published");
      }
      onSaved();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        toast.error(error.message);
      } else {
        toast.error("Could not save the harvest. Try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-5">
        <label
          htmlFor="batchCrop"
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          Crop
          <span aria-hidden className="text-destructive">
            {" "}
            *
          </span>
        </label>
        <Select
          items={(crops ?? []).map((crop) => ({
            value: crop._id,
            label: crop.category,
          }))}
          value={crops?.some((crop) => crop._id === cropId) ? cropId : ""}
          onValueChange={(value) => {
            setCropId((value as string) ?? "");
            setErrors((current) => {
              const next = { ...current };
              delete next.cropId;
              return next;
            });
          }}
          disabled={crops === null && !cropsError}
        >
          <SelectTrigger id="batchCrop" className="h-11 w-full">
            <SelectValue placeholder="Choose a crop" />
          </SelectTrigger>
          <SelectContent>
            {(crops ?? []).map((crop) => (
              <SelectItem key={crop._id} value={crop._id}>
                {crop.category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.cropId ? (
          <p className="mt-1.5 text-xs text-destructive">{errors.cropId}</p>
        ) : cropsError ? (
          <p className="mt-1.5 text-xs text-destructive">{cropsError}</p>
        ) : crops && crops.length === 0 ? (
          <p className="mt-1.5 text-xs text-muted-foreground">
            No active crops exist yet. Ask an admin to add one.
          </p>
        ) : (
          <p className="mt-1.5 text-xs text-muted-foreground">
            Only active crops can be used for a new harvest.
          </p>
        )}
      </div>

      <RegisterInput
        id="batchTitle"
        label="Harvest title"
        required
        value={title}
        error={errors.title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="e.g. Winter Bari Mango, first pick"
      />

      <FormField
        id="batchDescription"
        label="Description"
        required
        error={errors.description}
      >
        <Textarea
          id="batchDescription"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What is being harvested, how it is grown and packed…"
          className="min-h-24"
        />
      </FormField>

      <ImageUploadField
        label="Harvest image"
        required
        upload={uploadBatchImage}
        uploadedUrl={image}
        onUploadedUrlChange={(url) => {
          setImage(url);
          if (url) {
            setErrors((current) => {
              const next = { ...current };
              delete next.image;
              return next;
            });
          }
        }}
        onUploadingChange={setImageUploading}
        error={errors.image}
      />

      <div className="grid gap-x-4 sm:grid-cols-2">
        <DistrictSelect
          id="batchDistrict"
          label="Harvest district"
          required
          districts={[...DISTRICTS]}
          value={district}
          error={errors.district}
          onChange={(event) => setDistrict(event.target.value)}
        />
        <RegisterInput
          id="batchHarvestDate"
          label="Harvest date"
          required
          type="date"
          min={today}
          value={harvestDate}
          error={errors.harvestDate}
          onChange={(event) => setHarvestDate(event.target.value)}
        />
        <RegisterInput
          id="batchTotalKg"
          label="Total quantity (kg)"
          required
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          value={totalKg}
          error={errors.totalKg}
          onChange={(event) => setTotalKg(event.target.value)}
        />
        <RegisterInput
          id="batchMinOrderKg"
          label="Minimum order (kg)"
          required
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          value={minOrderKg}
          error={errors.minOrderKg}
          onChange={(event) => setMinOrderKg(event.target.value)}
        />
        <RegisterInput
          id="batchPricePerKg"
          label="Price per kg (৳)"
          required
          type="number"
          inputMode="decimal"
          min={0.01}
          step="0.01"
          value={pricePerKg}
          error={errors.pricePerKg}
          onChange={(event) => setPricePerKg(event.target.value)}
        />
        <RegisterInput
          id="batchDeliveryCharge"
          label="Delivery charge (৳)"
          required
          type="number"
          inputMode="decimal"
          min={0.01}
          step="0.01"
          value={deliveryCharge}
          error={errors.deliveryCharge}
          onChange={(event) => setDeliveryCharge(event.target.value)}
        />
      </div>

      <div className="mt-1 flex flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          disabled={saving}
          className="h-9 text-[13px]"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={saving || imageUploading}
          className="h-9 gap-1.5 px-4 text-[13px]"
        >
          {saving ? (
            <>
              <Loader2
                aria-hidden
                className="animate-spin motion-reduce:animate-none"
              />
              Saving…
            </>
          ) : editing ? (
            "Save changes"
          ) : (
            "Publish harvest"
          )}
        </Button>
      </div>
    </form>
  );
}
