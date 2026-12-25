"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Leaf, RefreshCw, ShoppingBag, Truck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { AccountIdentityCard } from "@/components/dashboard/shared/account-identity-card";
import { ProfileCompletenessCard } from "@/components/dashboard/shared/profile-completeness-card";
import { StatLedger } from "@/components/dashboard/shared/stat-ledger";
import { RemoteImage } from "@/components/dashboard/shared/remote-image";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { districtMessageKey } from "@/lib/districts";
import { useSession } from "@/lib/auth/auth-client";
import { firstName, formatBdt, formatDate } from "@/lib/dashboard/format";
import {
  getUserStats,
  listActiveCrops,
  listMyOrders,
  type Crop,
  type Order,
  type UserStats,
} from "@/lib/api";

export default function BuyerDashboardPage() {
  const t = useTranslations("dashboard");
  const tDistricts = useTranslations("districts");
  const { data: session } = useSession();
  const user = session?.user;
  const reduceMotion = useReducedMotion() ?? false;

  const [stats, setStats] = useState<UserStats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [allOrders, setAllOrders] = useState<Order[] | null>(null);
  const [crops, setCrops] = useState<Crop[] | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const [nextStats, orders] = await Promise.all([
          getUserStats(),
          listMyOrders(),
        ]);
        if (!cancelled) {
          setStats(nextStats);
          setStatsError(null);
          setAllOrders(orders);
        }
      } catch {
        if (!cancelled) {
          setStatsError(t("loadNumbersFailed"));
          setAllOrders([]);
        }
      }
      try {
        const activeCrops = await listActiveCrops();
        if (!cancelled) setCrops(activeCrops);
      } catch {
        if (!cancelled) setCrops([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, t, user?.id, user]);

  if (!user) return null;

  const recent = allOrders?.slice(0, 5) ?? null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcoming = (allOrders ?? [])
    .filter(
      (order) =>
        (order.status === "confirmed" || order.status === "dispatched") &&
        new Date(order.harvestDate).getTime() >= today.getTime(),
    )
    .sort(
      (a, b) =>
        new Date(a.harvestDate).getTime() - new Date(b.harvestDate).getTime(),
    )
    .slice(0, 3);

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mx-auto w-full max-w-6xl"
    >
      <DashboardPageHeader
        title={`${t("welcomeBack")}${firstName(user.name) ? `, ${firstName(user.name)}` : ""}`}
        description={t("buyerDashboardDescription")}
        actions={
          <>
            <Button
              render={<Link href="/dashboard/user/orders" />}
              variant="ghost"
              className="h-9 text-[13px]"
            >
              {t("myOrders")}
            </Button>
            <Button render={<Link href="/batches" />} className="h-9 gap-1.5 text-[13px]">
              {t("exploreHarvests")}
              <ArrowRight aria-hidden className="size-3.5" />
            </Button>
          </>
        }
      />

      <div className="mt-6">
        {stats ? (
          <StatLedger
            label={t("yourOrderNumbers")}
            items={[
              {
                label: t("totalOrders"),
                value: stats.totalOrders,
                hint: t("preordersPlaced"),
                icon: ShoppingBag,
                emphasis: true,
              },
              {
                label: t("activeOrders"),
                value: stats.activeOrders,
                hint: t("confirmedOrDispatched"),
              },
              {
                label: t("completedOrders"),
                value: stats.completedOrders,
                hint: t("deliveredToYou"),
              },
              {
                label: t("pendingOrders"),
                value: stats.pendingOrders,
                hint: t("awaitingPayment"),
              },
            ]}
          />
        ) : statsError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card px-5 py-4">
            <p className="text-sm text-muted-foreground">{statsError}</p>
            <Button
              variant="outline"
              onClick={() => setReloadKey((key) => key + 1)}
              className="h-8 gap-1.5 text-xs"
            >
              <RefreshCw aria-hidden className="size-3.5" />
              {t("retry")}
            </Button>
          </div>
        ) : (
          <Skeleton aria-busy="true" className="h-[122px] w-full rounded-2xl" />
        )}
      </div>

      {upcoming.length > 0 ? (
        <section aria-label={t("comingNext")} className="mt-5">
          <div className="mb-3 flex items-center gap-2">
            <Truck aria-hidden className="size-4 text-brand-700" />
            <h2 className="font-display text-base font-semibold text-brand-900">
              {t("comingNext")}
            </h2>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((order) => (
              <li
                key={order._id}
                className="min-w-0 rounded-2xl border border-line bg-card p-4"
              >
                <div className="flex items-start gap-3">
                  <RemoteImage
                    src={order.image}
                    alt={order.batchTitle}
                    className="size-10 shrink-0 rounded-lg sm:size-11"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {order.batchTitle}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {order.farmName} · {order.quantityKg} kg
                    </p>
                  </div>
                  <StatusBadge status={order.status} className="shrink-0" />
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  {t("harvest")}{" "}
                  <span className="font-semibold text-ink tabular-nums">
                    {formatDate(order.harvestDate)}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-5 rounded-2xl border border-line bg-card">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 md:px-6">
          <div>
            <h2 className="text-sm font-semibold text-ink">{t("recentOrders")}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t("yourLatestOrders")}
            </p>
          </div>
          <Link
            href="/dashboard/user/orders"
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline hover:underline-offset-4"
          >
            {t("viewAll")}
            <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        </div>

        {!recent ? (
          <div aria-busy="true" className="space-y-3 p-5">
            {[0, 1].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-lg" />
                <Skeleton className="h-4 w-48 max-w-full" />
                <Skeleton className="ml-auto h-5 w-20 rounded-full" />
              </div>
            ))}
          </div>
        ) : recent.length === 0 && statsError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-6">
            <p className="text-sm text-muted-foreground">
              {t("recentOrdersFailed")}
            </p>
            <Button
              variant="outline"
              onClick={() => setReloadKey((key) => key + 1)}
              className="h-8 gap-1.5 text-xs"
            >
              <RefreshCw aria-hidden className="size-3.5" />
              {t("retry")}
            </Button>
          </div>
        ) : recent.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title={t("nothingPreordered")}
            description={t("nothingPreorderedDescription")}
            action={
              <Button render={<Link href="/batches" />} className="h-9 text-[13px]">
                {t("browseHarvests")}
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((order) => (
              <li key={order._id} className="flex items-center gap-3 px-5 py-3 md:px-6">
                <RemoteImage src={order.image} alt={order.batchTitle} className="size-12 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{order.batchTitle}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {order.cropName} · {order.farmName} · {order.quantityKg} kg · {formatBdt(order.totalAmount)}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground tabular-nums">
                    {t("orderedHarvests")} {formatDate(order.createdAt)} · {t("harvestDate")} {formatDate(order.harvestDate)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <div className="flex gap-1.5">
                    <StatusBadge status={order.status} />
                    <span className="hidden sm:inline-flex">
                      <StatusBadge status={order.paymentStatus === "paid" ? "paid" : order.paymentStatus} />
                    </span>
                  </div>
                  <Link
                    href={`/batches/${order.batchId}`}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-700 hover:underline hover:underline-offset-4"
                  >
                    {t("viewDetails")}
                    <ArrowRight aria-hidden className="size-3" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {crops && crops.length > 0 ? (
        <section aria-label={t("inSeasonNow")} className="mt-6">
          <div className="mb-3 flex items-center gap-2">
            <Leaf aria-hidden className="size-4 text-brand-700" />
            <h2 className="font-display text-base font-semibold text-brand-900">
              {t("inSeasonNow")}
            </h2>
          </div>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {crops.slice(0, 6).map((crop) => (
              <li key={crop._id}>
                <Link
                  href={`/batches?category=${encodeURIComponent(crop.category)}`}
                  className="group block overflow-hidden rounded-2xl border border-line bg-card transition-colors hover:border-brand-700/40 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none"
                >
                  <RemoteImage
                    src={crop.image}
                    alt={crop.name}
                    className="h-24 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                  <span className="block px-3.5 py-3">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {crop.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                      {crop.category} · {crop.season}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr]">
        <AccountIdentityCard
          user={{ name: user.name, email: user.email, image: user.image, role: "user" }}
          items={[
            { label: t("phone"), value: user.phone || t("notAdded") },
            { label: t("district"), value: user.district ? tDistricts(districtMessageKey(user.district)) : t("notAdded") },
            { label: t("memberSince"), value: formatDate(user.createdAt) },
          ]}
        />
        <ProfileCompletenessCard
          fields={[
            { label: t("name"), done: !!user.name },
            { label: t("phone"), done: !!user.phone },
            { label: t("district"), done: !!user.district },
            { label: t("deliveryAddress"), done: !!user.address },
          ]}
        />
      </div>

      {!statsError && recent !== null && stats === null ? (
        <Button
          variant="ghost"
          onClick={() => setReloadKey((key) => key + 1)}
          className="mt-4 h-8 gap-1.5 text-xs"
        >
          <RefreshCw aria-hidden className="size-3.5" />
          {t("retryLoading")}
        </Button>
      ) : null}
    </motion.div>
  );
}
