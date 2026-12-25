"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DistrictSelect } from "@/components/forms/DistrictSelect";
import { RegisterInput } from "@/components/forms/RegisterInput";
import { useSession } from "@/lib/auth/auth-client";
import { formatBdt } from "@/lib/dashboard/format";
import { DISTRICTS } from "@/lib/districts";
import { createOrder, type Batch } from "@/lib/api";
import { INTL_LOCALES } from "@/i18n/config";

/** Session role, normalised the same way as the navbar identity. */
function roleOf(role?: string | null) {
  return role === "operator" || role === "admin" ? role : "user";
}

/**
 * Buyer pre-order form. The displayed total is a mirror only; the
 * server recomputes authoritatively and initiates Stripe Checkout.
 */
export function PreOrderForm({ batch }: { batch: Batch }) {
  const t = useTranslations("batches");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const numberLocale = INTL_LOCALES[locale === "bn" ? "bn" : "en"].number;
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = roleOf(user?.role);

  const [quantity, setQuantity] = useState(String(batch.minOrderKg));
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [district, setDistrict] = useState(user?.district ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  // Ref mirror of `submitting`: blocks a second submit fired before the
  // disabled state re-renders (rapid double-click / Enter spam).
  const submittingRef = useRef(false);

  const qty = Number(quantity);
  const total =
    Number.isInteger(qty) && qty > 0
      ? qty * batch.pricePerKg + batch.deliveryCharge
      : 0;

  if (isPending) {
    return <div aria-busy="true" className="mt-5 h-10 animate-pulse rounded-lg bg-sand motion-reduce:animate-none" />;
  }

  if (!user) {
    const returnTo = `/batches/${batch._id}`;
    return (
      <div className="mt-5">
        <Button render={<Link href={`/login?returnTo=${encodeURIComponent(returnTo)}`} />} className="h-10 w-full">
          {t("logInToPreorder")}
        </Button>
        <p className="mt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
          {t("buyerOnly")}
        </p>
      </div>
    );
  }

  if (role !== "user") {
    return (
      <p className="mt-5 rounded-xl bg-background px-3 py-3 text-center text-xs leading-relaxed text-muted-foreground">
        {t("buyerAccountsOnly", {
          role: tCommon(role === "operator" ? "roleOperator" : "roleAdmin"),
        })}
      </p>
    );
  }

  if (batch.status !== "open" || batch.soldOut) {
    return (
      <p className="mt-5 rounded-xl bg-background px-3 py-3 text-center text-xs leading-relaxed text-muted-foreground">
        {t("harvestUnavailableForPreorder", {
          status: tCommon(
            batch.soldOut
              ? "soldOut"
              : batch.status === "open"
                ? "open"
                : "cancelled",
          ),
        })}
      </p>
    );
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const next: Record<string, string> = {};
    if (!Number.isInteger(qty) || qty < batch.minOrderKg || qty > batch.availableKg) {
    next.quantityKg = t("quantityRange", {
      min: batch.minOrderKg,
      max: batch.availableKg,
    });
    }
    if (!phone.trim()) next.buyerPhone = t("phoneRequired");
    if (!district) next.deliveryDistrict = t("chooseDeliveryDistrict");
    if (!address.trim()) next.deliveryAddress = t("addressRequired");
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const { gatewayUrl } = await createOrder({
        batchId: batch._id,
        quantityKg: qty,
        buyerPhone: phone.trim(),
        deliveryDistrict: district,
        deliveryAddress: address.trim(),
      });
      window.location.assign(gatewayUrl);
    } catch (error) {
      toast.error(t("placeOrderFailed"));
      // Only reached on failure: on success the browser is navigating to
      // Stripe Checkout, so the button stays disabled in-flight.
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="mt-5">
      <RegisterInput
        id="orderQuantity"
        label={t("quantityMin", { count: batch.minOrderKg })}
        required
        type="number"
        inputMode="numeric"
        min={batch.minOrderKg}
        max={batch.availableKg}
        step={1}
        value={quantity}
        error={errors.quantityKg}
        disabled={submitting}
        onChange={(event) => setQuantity(event.target.value)}
      />
      <RegisterInput
        id="orderPhone"
        label={tCommon("phone")}
        required
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={phone}
        error={errors.buyerPhone}
        disabled={submitting}
        onChange={(event) => setPhone(event.target.value)}
      />
      <DistrictSelect
        id="orderDistrict"
        label={tCommon("district")}
        required
        districts={[...DISTRICTS]}
        value={district}
        error={errors.deliveryDistrict}
        disabled={submitting}
        onChange={(event) => setDistrict(event.target.value)}
      />
      <RegisterInput
        id="orderAddress"
        label={t("deliveryAddress")}
        required
        autoComplete="street-address"
        placeholder={t("deliveryAddressPlaceholder")}
        value={address}
        error={errors.deliveryAddress}
        disabled={submitting}
        onChange={(event) => setAddress(event.target.value)}
      />

      <div className="flex items-center justify-between rounded-xl bg-background px-3 py-2.5 text-sm">
        <span className="text-muted-foreground">{t("totalToPay")}</span>
        <span className="font-semibold text-brand-900 tabular-nums">{formatBdt(total, numberLocale)}</span>
      </div>

      <Button type="submit" disabled={submitting} className="mt-3 h-10 w-full gap-1.5">
        {submitting ? (
          <>
            <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
            {t("processing")}
          </>
        ) : (
          t("preorderHarvest")
        )}
      </Button>
      <p className="mt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
        {t("securePaymentNote")}
      </p>
    </form>
  );
}
