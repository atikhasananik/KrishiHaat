"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { AccountIdentityCard } from "@/components/dashboard/shared/account-identity-card";
import { ProfileCompletenessCard } from "@/components/dashboard/shared/profile-completeness-card";
import { useSession } from "@/lib/auth/auth-client";
import { firstName, formatDate } from "@/lib/dashboard/format";
import { ShoppingBag } from "lucide-react";

export default function BuyerDashboardPage() {
  const { data: session } = useSession();
  const user = session?.user;
  if (!user) return null;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title={`Welcome back, ${firstName(user.name)}`}
        description="Track your harvest pre-orders, payments and deliveries from one place."
        actions={
          <Button render={<Link href="/" />} variant="outline" className="h-9 text-[13px]">
            Explore KrishiHaat
          </Button>
        }
      />

      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr]">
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

      <div className="mt-5 rounded-2xl border border-line bg-white">
        <div className="border-b border-line px-5 py-4 md:px-6">
          <h2 className="text-sm font-semibold text-ink">Your harvest activity</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Pre-orders, payments and delivery updates land here as you use the
            marketplace.
          </p>
        </div>
        <EmptyState
          icon={ShoppingBag}
          title="Nothing pre-ordered yet"
          description="When you place a pre-order you will see the harvest, its payment state and the delivery update here."
          action={
            <Button render={<Link href="/dashboard/profile" />} className="h-9 text-[13px]">
              Complete your profile
            </Button>
          }
        />
      </div>
    </div>
  );
}
