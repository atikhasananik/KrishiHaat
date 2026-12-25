"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/forms/FormField";
import { RegisterInput } from "@/components/forms/RegisterInput";
import {
  CROP_CATEGORIES,
  createCrop,
  updateCrop,
  type Crop,
  type CropCategory,
} from "@/lib/api";
import { validateCropForm } from "./crop-form-dialog.validation";

/**
 * Create/edit crop dialog. Mounted only while open (and keyed by crop),
 * so its fields always start from the record being edited.
 */
export function CropFormDialog({
  crop,
  onClose,
  onSaved,
}: {
  crop?: Crop | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const t = useTranslations("adminDashboard");
  const editing = !!crop;
  const [name, setName] = React.useState(crop?.name ?? "");
  const [category, setCategory] = React.useState<CropCategory>(
    crop?.category ?? "Vegetable",
  );
  const [image, setImage] = React.useState(crop?.image ?? "");
  const [season, setSeason] = React.useState(crop?.season ?? "");
  const [description, setDescription] = React.useState(
    crop?.description ?? "",
  );
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;

    const { errors: nextErrors, input } = validateCropForm(
      { name, image, season, description },
      category,
      {
        nameRequired: t("nameRequired"),
        imageRequired: t("imageRequired"),
        imageInvalid: t("imageInvalid"),
        seasonRequired: t("seasonRequired"),
        descriptionRequired: t("descriptionRequired"),
      },
    );
    setErrors(nextErrors);
    if (!input) return;

    setSaving(true);
    try {
      if (editing) {
        await updateCrop(crop._id, input);
        toast.success(t("cropUpdated"));
      } else {
        await createCrop(input);
        toast.success(t("cropAdded"));
      }
      onSaved();
      onClose();
    } catch {
      toast.error(t("couldNotSaveCrop"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editing ? t("editCrop") : t("addCrop")}
          </DialogTitle>
          <DialogDescription>
            {t("cropFormDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate>
          <RegisterInput
            id="cropName"
            label={t("cropName")}
            required
            value={name}
            error={errors.name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t("cropNamePlaceholder")}
          />

          <div className="mb-5">
            <label
              htmlFor="cropCategory"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              {t("category")}
            </label>
            <Select
              value={category}
              onValueChange={(value) =>
                setCategory((value as CropCategory) ?? "Vegetable")
              }
            >
              <SelectTrigger id="cropCategory" className="h-11 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CROP_CATEGORIES.map((option) => (
                  <SelectItem key={option} value={option}>
                    {t(
                      option === "Fruit"
                        ? "categoryFruit"
                        : option === "Vegetable"
                          ? "categoryVegetable"
                          : option === "Rice & Grain"
                            ? "categoryGrain"
                            : option === "Fish"
                              ? "categoryFish"
                              : option === "Honey & Dairy"
                                ? "categoryDairy"
                                : "categorySpice",
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category ? (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.category}
              </p>
            ) : null}
          </div>

          <RegisterInput
            id="cropImage"
            label={t("imageUrl")}
            required
            type="url"
            value={image}
            error={errors.image}
            helper={t("imageUrlHelper")}
            onChange={(event) => setImage(event.target.value)}
            placeholder={t("imageUrlPlaceholder")}
          />

          <RegisterInput
            id="cropSeason"
            label={t("season")}
            required
            value={season}
            error={errors.season}
            onChange={(event) => setSeason(event.target.value)}
            placeholder={t("seasonPlaceholder")}
          />

          <FormField
            id="cropDescription"
            label={t("description")}
            required
            error={errors.description}
          >
            <Textarea
              id="cropDescription"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={t("cropDescriptionPlaceholder")}
              className="min-h-24"
            />
          </FormField>

          <DialogFooter className="mt-2">
            <DialogClose render={<Button variant="outline" type="button" />}>
              {t("cancel")}
            </DialogClose>
            <Button type="submit" disabled={saving} className="gap-1.5">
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
                t("addCrop")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
