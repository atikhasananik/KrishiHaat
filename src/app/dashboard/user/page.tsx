"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { AccountIdentityCard } from "@/components/dashboard/shared/account-identity-card";
import { ProfileCompletenessCard } from "@/components/dashboard/shared/profile-completeness-card";
import { StatLedger } from "@/components/dashboard/shared/stat-ledger";
import { RemoteImage } from "@/components/dashboard/shared/remote-image";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { useSession } from "@/lib/auth/auth-client";
import { firstName, formatBdt, formatDate } from "@/lib/dashboard/format";
import { getUserStats, listMyOrders, type Order, type UserStats } from "@/lib/api";

export default function BuyerDashboardPage() {
  const { data: session } = useSession();
  const user = session?.user;

  const [stats, setStats] = useState<UserStats | null>(null);
  const [recent, setRecent] = useState<Order[] | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [nextStats, orders] = await Promise.all([
          getUserStats(),
          listMyOrders(),
        ]);
        if (!cancelled) {
          setStats(nextStats);
          setRecent(orders.slice(0, 5));
        }
      } catch {
        if (!cancelled) setRecent([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  if (!user) return null;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title={`Welcome back, ${firstName(user.name)}`}
        description="Track your harvest pre-orders, payments and deliveries from one place."
        actions={
          <Button render={<Link href="/batches" />} variant="outline" className="h-9 text-[13px]">
            Browse harvests
          </Button>
        }
      />

      <div className="mt-6">
        {stats ? (
          <StatLedger
            label="Your order numbers"
            items={[
              {
                label: "Total orders",
                value: stats.totalOrders,
                hint: "Pre-orders placed",
                icon: ShoppingBag,
              },
              {
                label: "Active orders",
                value: stats.activeOrders,
                hint: "Confirmed or dispatched",
              },
              {
                label: "Total kg purchased",
                value: stats.totalKgPurchased,
                hint: "kg across all orders",
              },
              {
                label: "Total spent",
                value: formatBdt(stats.totalSpent),
                hint: "Validated payments",
              },
            ]}
          />
        ) : (
          <Skeleton aria-busy="true" className="h-[122px] w-full rounded-2xl" />
        )}
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 md:px-6">
          <div>
            <h2 className="text-sm font-semibold text-ink">Recent orders</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Your latest pre-orders and their payment state.
            </p>
          </div>
          <Link
            href="/dashboard/user/orders"
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline hover:underline-offset-4"
          >
            View all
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
        ) : recent.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Nothing pre-ordered yet"
            description="When you place a pre-order you will see the harvest, its payment state and the delivery update here."
            action={
              <Button render={<Link href="/batches" />} className="h-9 text-[13px]">
                Browse harvests
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((order) => (
              <li key={order._id} className="flex items-center gap-3 px-5 py-3 md:px-6">
                <RemoteImage src={order.image} alt={order.batchTitle} className="size-10 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{order.batchTitle}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {order.quantityKg} kg · {formatDate(order.harvestDate)} · {formatBdt(order.totalAmount)}
                  </p>
                </div>
                <StatusBadge status={order.status} />
                <span className="hidden sm:inline-flex">
                  <StatusBadge status={order.paymentStatus === "paid" ? "paid" : order.paymentStatus} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr]">
        <AccountIdentityCard
          user={{ name: user.name, email: user.email, image: user.image, role: "user" }}
          items={[
            { label: "Phone", value: user.phone || "Not added yet" },
            { label: "District", value: user.district || "Not added yet" },
            { label: "Member since", value: formatDate(user.createdAt) },
          ]}
        />
        <ProfileCompletenessCard
          fields={[
            { label: "Name", done: !!user.name },
            { label: "Phone number", done: !!user.phone },
            { label: "District", done: !!user.district },
            { label: "Delivery address", done: !!user.address },
          ]}
        />
      </div>

      {recent !== null && stats === null ? (
        <Button
          variant="ghost"
          onClick={() => setReloadKey((key) => key + 1)}
          className="mt-4 h-8 gap-1.5 text-xs"
        >
          <RefreshCw aria-hidden className="size-3.5" />
          Retry loading your numbers
        </Button>
      ) : null}
    </div>
  );
}
