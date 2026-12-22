"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DistrictSelect } from "@/components/forms/DistrictSelect";
import { RegisterInput } from "@/components/forms/RegisterInput";
import { authClient, useSession } from "@/lib/auth/auth-client";
import { ImageUploadField } from "@/components/dashboard/shared/image-upload-field";
import { uploadProfileImage } from "@/lib/api";
import { normalizeDashboardRole } from "@/lib/dashboard/navigation";
import { DISTRICTS } from "@/lib/districts";
import { validateProfile, type ProfileErrors, type ProfileValues } from "./profile-form.validation";


/**
 * Editable account fields. Email and role stay read-only (owned by the
 * auth server). The profile picture is an image URL (same convention as
 * crop/batch images) until upload storage exists.
 */
export function ProfileForm() {
  const { data: session, refetch } = useSession();
  const user = session?.user;
  const role = normalizeDashboardRole(user?.role);

  const [values, setValues] = React.useState<ProfileValues>(() => ({
    name: user?.name ?? "",
    image: user?.image ?? "",
    phone: user?.phone ?? "",
    district: user?.district ?? "",
    address: user?.address ?? "",
    farmName: user?.farmName ?? "",
  }));
  const [errors, setErrors] = React.useState<ProfileErrors>({});
  const [saving, setSaving] = React.useState(false);
  const [imageUploading, setImageUploading] = React.useState(false);

  const set = (field: keyof ProfileValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };


  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving || imageUploading) return;

    const nextErrors = validateProfile(values, role);
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSaving(true);
    const { error } = await authClient.updateUser({
      name: values.name.trim(),
      image: values.image.trim() || null,
      phone: values.phone.trim(),
      district: values.district,
      address: values.address.trim(),
      ...(role === "operator" ? { farmName: values.farmName.trim() } : {}),
    });
    setSaving(false);

    if (error) {
      toast.error(error.message || "Could not save your profile. Try again.");
      return;
    }

    toast.success("Profile updated");
    await refetch();
  };

  const reset = () => {
    if (!user) return;
    setValues({
      name: user.name ?? "",
      image: user.image ?? "",
      phone: user.phone ?? "",
      district: user.district ?? "",
      address: user.address ?? "",
      farmName: user.farmName ?? "",
    });
    setErrors({});
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <RegisterInput
            id="profileName"
            label="Full name"
            required
            autoComplete="name"
            value={values.name}
            error={errors.name}
            onChange={(event) => set("name", event.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <ImageUploadField
            label="Profile picture"
            upload={uploadProfileImage}
            uploadedUrl={values.image}
            onUploadedUrlChange={(url) => set("image", url)}
            onUploadingChange={setImageUploading}
            error={errors.image}
          />
        </div>
        <RegisterInput
          id="profilePhone"
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="01712345678"
          value={values.phone}
          error={errors.phone}
          helper="Buyers and operators use this to reach you."
          onChange={(event) => set("phone", event.target.value)}
        />
        <DistrictSelect
          id="profileDistrict"
          label="District"
          districts={[...DISTRICTS]}
          value={values.district}
          error={errors.district}
          onChange={(event) => set("district", event.target.value)}
        />
        <div className="sm:col-span-2">
          <RegisterInput
            id="profileAddress"
            label={role === "operator" ? "Farm address" : "Delivery address"}
            autoComplete="street-address"
            placeholder="House, road, area"
            value={values.address}
            error={errors.address}
            onChange={(event) => set("address", event.target.value)}
          />
        </div>
        {role === "operator" ? (
          <div className="sm:col-span-2">
            <RegisterInput
              id="profileFarmName"
              label="Farm / group name"
              required
              value={values.farmName}
              error={errors.farmName}
              onChange={(event) => set("farmName", event.target.value)}
            />
          </div>
        ) : null}
      </div>

      <div className="mt-1 flex flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={reset}
          disabled={saving}
          className="h-9 text-[13px]"
        >
          Reset
        </Button>
        <Button type="submit" disabled={saving || imageUploading} className="h-9 gap-1.5 px-4 text-[13px]">
          {saving ? (
            <>
              <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
              Saving…
            </>
          ) : (
            "Save changes"
          )}
        </Button>
      </div>
    </form>
  );
}
