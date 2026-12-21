"use client";

import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { AccountIdentityCard } from "@/components/dashboard/shared/account-identity-card";

import { ProfileForm } from "@/components/dashboard/profile/profile-form";
import { useSession } from "@/lib/auth/auth-client";
import { formatDate } from "@/lib/dashboard/format";
import { normalizeDashboardRole } from "@/lib/dashboard/navigation";

export default function ProfilePage() {
  const { data: session } = useSession();
  const user = session?.user;
  if (!user) return null;

  const role = normalizeDashboardRole(user.role);

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title="Profile"
        description="The details other people on KrishiHaat see, and how we reach you."
      />

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.35fr]">
        <div className="space-y-5">
          <AccountIdentityCard
            user={{
              name: user.name,
              email: user.email,
              image: user.image,
              role,
            }}
            items={[
              { label: "Phone", value: user.phone || "Not added yet" },
              { label: "District", value: user.district || "Not added yet" },
              ...(role === "operator"
                ? [
                    {
                      label: "Farm / group",
                      value: user.farmName || "Not added yet",
                    },
                    {
                      label: "Verification",
                      value: user.isVerified ? (
                        <Badge
                          variant="secondary"
                          className="bg-brand-100 text-brand-900"
                        >
                          <ShieldCheck aria-hidden className="size-3" />
                          Verified
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="bg-warning-soft text-warning"
                        >
                          Pending review
                        </Badge>
                      ),
                    },
                  ]
                : []),
              { label: "Member since", value: formatDate(user.createdAt) },
            ]}
          />

          <p className="rounded-2xl border border-line bg-card px-5 py-4 text-xs leading-relaxed text-muted-foreground">
            Email address and account role are managed by KrishiHaat and cannot
            be edited here. Need them changed? Contact platform support.
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-card p-5 md:p-6">
          <h2 className="text-sm font-semibold text-ink">Account details</h2>
          <p className="mt-1 mb-5 text-xs leading-relaxed text-muted-foreground">
            Keep your contact and delivery details current so orders and
            harvest updates reach the right place.
          </p>
          <ProfileForm />
        </div>
      </div>
    </div>
  );
}
