import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { FormField } from "./FormField";
import { districtMessageKey } from "@/lib/districts";

interface DistrictSelectProps
  extends Omit<React.ComponentProps<"select">, "id"> {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  helper?: string;
  districts?: string[];
}

const selectClassName =
  "h-11 w-full rounded-md border border-line bg-card px-3 text-sm text-ink outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-brand-700/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Native district `<select>` (DESIGN-DIRECTION §11: "native select (64,
 * searchable native on mobile)"). Until the canonical 64-list exists
 * (`lib/districts.ts`), the only option is a placeholder.
 */
export function DistrictSelect({
  id,
  label,
  required,
  error,
  helper,
  districts = [],
  className,
  ...props
}: DistrictSelectProps) {
  const t = useTranslations("auth");
  const tDistricts = useTranslations("districts");
  return (
    <FormField
      id={id}
      label={label}
      required={required}
      error={error}
      helper={helper}
    >
      <select
        id={id}
        required={required}
        aria-invalid={!!error}
        className={cn(selectClassName, className)}
        {...props}
      >
        <option value="">{t("selectDistrict")}</option>
        {districts.map((d) => (
          <option key={d} value={d}>
            {tDistricts(districtMessageKey(d))}
          </option>
        ))}
      </select>
    </FormField>
  );
}
