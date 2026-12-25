import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

type AccountType = "buyer" | "operator";

interface AccountTypeSelectorProps {
  value: AccountType;
  onChange: (value: AccountType) => void;
  error?: string;
  helper?: string;
}

const OPTIONS: { value: AccountType; title: string; description: string }[] = [
  { value: "buyer", title: "roleBuyer", description: "buyerDescription" },
  { value: "operator", title: "roleOperator", description: "operatorDescription" },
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
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  return (
    <div className="mb-5">
      <span className="mb-1.5 block text-sm font-medium text-ink">
        {t("accountType")}
      </span>
      <div
        role="radiogroup"
        aria-label={t("accountType")}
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
                  : "border-line bg-card hover:border-brand-700/50",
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
                  {option.value === "buyer"
                    ? tCommon(option.title)
                    : tCommon(option.title)}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {t(option.description)}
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
