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
  createBatch,
  listActiveCrops,
  updateBatch,
  uploadBatchImage,
  type Batch,
  type Crop,
} from "@/lib/api";
import { DISTRICTS } from "@/lib/districts";
import type { FieldErrors } from "./batch-form.validation";
import { validateBatchForm } from "./batch-form.validation";
import { useTranslations } from "next-intl";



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
  const t = useTranslations("operatorDashboard");
  const tCommon = useTranslations("common");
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
      } catch {
        if (!cancelled) {
          setCropsError(t("couldNotLoadCrops"));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const today = new Date().toISOString().slice(0, 10);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;

    const { errors: next, payload } = validateBatchForm(
      {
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
      },
      {
        crops,
        initial,
        messages: {
          chooseCrop: t("validationChooseCrop"),
          chooseActiveCrop: t("validationChooseActiveCrop"),
          titleRequired: t("validationTitleRequired"),
          descriptionRequired: t("validationDescriptionRequired"),
          uploadImage: t("validationUploadImage"),
          invalidImage: t("validationInvalidImage"),
          chooseDistrict: t("validationChooseDistrict"),
          chooseHarvestDate: t("validationChooseHarvestDate"),
          futureHarvestDate: t("validationFutureHarvestDate"),
          positiveWholeKg: t("validationPositiveWholeKg"),
          minimumExceedsTotal: t("validationMinimumExceedsTotal"),
          positivePrice: t("validationPositivePrice"),
          belowSoldKg: (soldKg) => t("validationBelowSoldKg", { soldKg }),
          positiveDeliveryCharge: t("validationPositiveDeliveryCharge"),
        },
      },
    );
    setErrors(next);
    if (!payload) return;

    setSaving(true);
    try {
      if (editing) {
        await updateBatch(initial._id, payload);
        toast.success(t("harvestUpdated"));
      } else {
        await createBatch(payload);
        toast.success(t("harvestPublished"));
      }
      onSaved();
    } catch {
      toast.error(t("couldNotSaveHarvest"));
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
          {t("crop")}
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
            <SelectValue placeholder={t("chooseCrop")} />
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
            {t("noActiveCrops")}
          </p>
        ) : (
          <p className="mt-1.5 text-xs text-muted-foreground">
            {t("activeCropsOnly")}
          </p>
        )}
      </div>

      <RegisterInput
        id="batchTitle"
        label={t("harvestTitle")}
        required
        value={title}
        error={errors.title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder={t("harvestTitlePlaceholder")}
      />

      <FormField
        id="batchDescription"
        label={t("description")}
        required
        error={errors.description}
      >
        <Textarea
          id="batchDescription"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder={t("harvestDescriptionPlaceholder")}
          className="min-h-24"
        />
      </FormField>

      <ImageUploadField
        label={t("harvestImage")}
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
          label={t("harvestDistrict")}
          required
          districts={[...DISTRICTS]}
          value={district}
          error={errors.district}
          onChange={(event) => setDistrict(event.target.value)}
        />
        <RegisterInput
          id="batchHarvestDate"
          label={t("harvestDate")}
          required
          type="date"
          min={today}
          value={harvestDate}
          error={errors.harvestDate}
          onChange={(event) => setHarvestDate(event.target.value)}
        />
        <RegisterInput
          id="batchTotalKg"
          label={t("totalQuantity")}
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
          label={t("minimumOrder")}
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
          label={t("pricePerKg")}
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
          label={t("deliveryCharge")}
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
          {tCommon("cancel")}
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
              {t("saving")}
            </>
          ) : editing ? (
            t("saveChanges")
          ) : (
            t("publishHarvest")
          )}
        </Button>
      </div>
    </form>
  );
}
