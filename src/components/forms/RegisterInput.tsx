import * as React from "react";
import { cn } from "@/lib/utils";
import { FormField } from "./FormField";

interface RegisterInputProps
  extends React.ComponentProps<"input"> {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  helper?: string;
}

const inputClassName =
  "h-11 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-brand-700/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Labelled text input (DESIGN-DIRECTION §15): label above, input 44px
 * min-height, `line` border, brand-700 focus ring.
 */
export function RegisterInput({
  id,
  label,
  required,
  error,
  helper,
  className,
  ...props
}: RegisterInputProps) {
  return (
    <FormField
      id={id}
      label={label}
      required={required}
      error={error}
      helper={helper}
    >
      <input
        id={id}
        required={required}
        aria-invalid={!!error}
        className={cn(inputClassName, className)}
        {...props}
      />
    </FormField>
  );
}
