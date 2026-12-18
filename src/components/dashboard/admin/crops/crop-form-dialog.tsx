"use client";

import * as React from "react";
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
  ApiError,
  CROP_CATEGORIES,
  createCrop,
  updateCrop,
  type Crop,
  type CropCategory,
  type CropInput,
} from "@/lib/api";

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

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = "Name is required.";
    if (!image.trim()) nextErrors.image = "Image URL is required.";
    else if (!/^(\/[^/\s]\S*|https?:\/\/\S+)$/i.test(image.trim()))
      nextErrors.image =
        "Enter a valid http(s) image URL or a same-site path (e.g. /images/crops/mango.webp).";
    if (!season.trim()) nextErrors.season = "Season is required.";
    if (!description.trim())
      nextErrors.description = "Description is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const input: CropInput = {
      name: name.trim(),
      category,
      image: image.trim(),
      season: season.trim(),
      description: description.trim(),
    };

    setSaving(true);
    try {
      if (editing) {
        await updateCrop(crop._id, input);
        toast.success("Crop updated");
      } else {
        await createCrop(input);
        toast.success("Crop added");
      }
      onSaved();
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        toast.error(error.message);
      } else {
        toast.error("Could not save the crop. Try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editing ? "Edit crop" : "Add a crop"}
          </DialogTitle>
          <DialogDescription>
            Crops are the catalogue harvests are built from. Inactive crops
            stay in history but cannot be used for new harvests.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate>
          <RegisterInput
            id="cropName"
            label="Crop name"
            required
            value={name}
            error={errors.name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Bari Mango"
          />

          <div className="mb-5">
            <label
              htmlFor="cropCategory"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Category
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
                    {option}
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
            label="Image URL"
            required
            type="url"
            value={image}
            error={errors.image}
            helper="A direct https image link, or a same-site path such as /images/crops/mango.webp."
            onChange={(event) => setImage(event.target.value)}
            placeholder="https://…/mango.jpg"
          />

          <RegisterInput
            id="cropSeason"
            label="Season"
            required
            value={season}
            error={errors.season}
            onChange={(event) => setSeason(event.target.value)}
            placeholder="e.g. May to July"
          />

          <FormField
            id="cropDescription"
            label="Description"
            required
            error={errors.description}
          >
            <Textarea
              id="cropDescription"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What makes this crop worth pre-ordering?"
              className="min-h-24"
            />
          </FormField>

          <DialogFooter className="mt-2">
            <DialogClose render={<Button variant="outline" type="button" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={saving} className="gap-1.5">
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
                "Add crop"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
