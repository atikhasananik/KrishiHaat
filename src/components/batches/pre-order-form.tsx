"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DistrictSelect } from "@/components/forms/DistrictSelect";
import { RegisterInput } from "@/components/forms/RegisterInput";
import { useSession } from "@/lib/auth/auth-client";
import { formatBdt } from "@/lib/dashboard/format";
import { DISTRICTS } from "@/lib/districts";
import { ApiError, createOrder, type Batch } from "@/lib/api";

/** Session role, normalised the same way as the navbar identity. */
function roleOf(role?: string | null) {
  return role === "operator" || role === "admin" ? role : "user";
}

/**
 * Buyer pre-order form. The displayed total is a mirror only; the
 * server recomputes authoritatively and initiates Stripe Checkout.
 */
export function PreOrderForm({ batch }: { batch: Batch }) {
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
          Log in to pre-order
        </Button>
        <p className="mt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
          Only signed-in buyers can place a pre-order.
        </p>
      </div>
    );
  }

  if (role !== "user") {
    return (
      <p className="mt-5 rounded-xl bg-background px-3 py-3 text-center text-xs leading-relaxed text-muted-foreground">
        Only buyer accounts can place pre-orders. You are signed in as an{" "}
        {role === "operator" ? "operator" : "admin"}.
      </p>
    );
  }

  if (batch.status !== "open" || batch.soldOut) {
    return (
      <p className="mt-5 rounded-xl bg-background px-3 py-3 text-center text-xs leading-relaxed text-muted-foreground">
        This harvest is {batch.soldOut ? "sold out" : batch.status} and can no
        longer be pre-ordered.
      </p>
    );
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const next: Record<string, string> = {};
    if (!Number.isInteger(qty) || qty < batch.minOrderKg || qty > batch.availableKg) {
      next.quantityKg = `Choose ${batch.minOrderKg}–${batch.availableKg} kg.`;
    }
    if (!phone.trim()) next.buyerPhone = "Phone number is required.";
    if (!district) next.deliveryDistrict = "Choose your delivery district.";
    if (!address.trim()) next.deliveryAddress = "Delivery address is required.";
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
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        toast.error(error.message);
      } else {
        toast.error("Could not place the pre-order. Try again.");
      }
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
        label={`Quantity (min ${batch.minOrderKg} kg)`}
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
        label="Phone number"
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
        label="Delivery district"
        required
        districts={[...DISTRICTS]}
        value={district}
        error={errors.deliveryDistrict}
        disabled={submitting}
        onChange={(event) => setDistrict(event.target.value)}
      />
      <RegisterInput
        id="orderAddress"
        label="Delivery address"
        required
        autoComplete="street-address"
        placeholder="House, road, area"
        value={address}
        error={errors.deliveryAddress}
        disabled={submitting}
        onChange={(event) => setAddress(event.target.value)}
      />

      <div className="flex items-center justify-between rounded-xl bg-background px-3 py-2.5 text-sm">
        <span className="text-muted-foreground">Total to pay</span>
        <span className="font-semibold text-brand-900 tabular-nums">{formatBdt(total)}</span>
      </div>

      <Button type="submit" disabled={submitting} className="mt-3 h-10 w-full gap-1.5">
        {submitting ? (
          <>
            <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
            Processing…
          </>
        ) : (
          "Pre-order harvest"
        )}
      </Button>
      <p className="mt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
        You&rsquo;ll be redirected to secure payment. Nothing is charged here.
      </p>
    </form>
  );
}
