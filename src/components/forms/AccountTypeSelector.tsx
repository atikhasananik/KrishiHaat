import * as React from "react";
import { cn } from "@/lib/utils";

type AccountType = "buyer" | "operator";

interface AccountTypeSelectorProps {
  value: AccountType;
  onChange: (value: AccountType) => void;
  error?: string;
  helper?: string;
}

const OPTIONS: { value: AccountType; title: string; description: string }[] = [
  {
    value: "buyer",
    title: "Buyer",
    description: "Discover and pre-order fresh seasonal harvests.",
  },
  {
    value: "operator",
    title: "Operator",
    description: "Bring your harvest closer to more buyers.",
  },
];

/**
 * Account type radio cards (DESIGN-DIRECTION §11: "account-type = radio
 * cards (Buyer / Operator)"). Admin is never offered (sanitised to user).
 */
export function AccountTypeSelector({
  value,
  onChange,
  error,
  helper,
}: AccountTypeSelectorProps) {
  return (
    <div className="mb-5">
      <span className="mb-1.5 block text-sm font-medium text-ink">
        Account type
      </span>
      <div
        role="radiogroup"
        aria-label="Account type"
        className="grid gap-3 sm:grid-cols-2"
      >
        {OPTIONS.map((option) => {
          const selected = value === option.value;
          return (
            <label
              key={option.value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors",
                selected
                  ? "border-brand-700 bg-brand-100/60 ring-2 ring-brand-700/40"
                  : "border-line bg-white hover:border-brand-700/50",
              )}
            >
              <input
                type="radio"
                name="accountType"
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span>
                <span className="block text-sm font-semibold text-ink">
                  {option.title}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {option.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      ) : helper ? (
        <p className="mt-1.5 text-xs text-muted-foreground">{helper}</p>
      ) : null}
    </div>
  );
}
