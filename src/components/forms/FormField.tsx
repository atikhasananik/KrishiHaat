import * as React from "react";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  helper?: string;
  children: React.ReactNode;
}

/**
 * One FormField (DESIGN-DIRECTION §15): label (14px medium, ink) above the
 * control; helper or error below. Injects `aria-describedby` (helper +
 * error ids) into the control so screen readers announce it.
 */
export function FormField({
  id,
  label,
  required,
  error,
  helper,
  children,
}: FormFieldProps) {
  const describedBy = [
    helper ? `${id}-helper` : null,
    error ? `${id}-error` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const child = React.isValidElement(children)
    ? React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        "aria-describedby": describedBy || undefined,
      })
    : children;

  return (
    <div className="mb-5">
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-ink"
      >
        {label}
        {required ? (
          <span aria-hidden className="text-destructive">
            {" "}
            *
          </span>
        ) : null}
      </label>
      {child}
      {error ? (
        <p
          role="alert"
          id={`${id}-error`}
          className="mt-1.5 text-xs text-destructive"
        >
          {error}
        </p>
      ) : helper ? (
        <p
          id={`${id}-helper`}
          className="mt-1.5 text-xs text-muted-foreground"
        >
          {helper}
        </p>
      ) : null}
    </div>
  );
}
