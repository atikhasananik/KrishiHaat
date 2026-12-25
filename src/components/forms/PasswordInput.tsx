"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { FormField } from "./FormField";

interface PasswordInputProps
  extends React.ComponentProps<"input"> {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  helper?: string;
}

const inputClassName =
  "h-11 w-full rounded-md border border-line bg-card px-3 pr-11 text-sm text-ink outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-brand-700/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Password input with a visibility toggle (DESIGN-DIRECTION §11).
 */
export function PasswordInput({
  id,
  label,
  required,
  error,
  helper,
  className,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false);
  const t = useTranslations("auth");

  return (
    <FormField
      id={id}
      label={label}
      required={required}
      error={error}
      helper={helper}
    >
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          required={required}
          aria-invalid={!!error}
          className={cn(inputClassName, className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t("hidePassword") : t("showPassword")}
          className="absolute inset-y-0 right-0 flex h-11 w-11 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700/70 motion-safe:transition-none"
        >
          {visible ? (
            <EyeOff aria-hidden className="size-4" />
          ) : (
            <Eye aria-hidden className="size-4" />
          )}
        </button>
      </div>
    </FormField>
  );
}
