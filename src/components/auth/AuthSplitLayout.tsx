import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import * as React from "react";
import { getTranslations } from "next-intl/server";

interface AuthSplitLayoutProps {
  left: React.ReactNode;
  right: React.ReactNode;
}

/**
 * Shared auth page shell: container (max-w-7xl), two-column grid on
 * desktop, "Back to Home" link at the top-left of the form column.
 */
export async function AuthSplitLayout({ left, right }: AuthSplitLayoutProps) {
  const t = await getTranslations("auth");
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        {left}
        <div className="max-w-[560px]">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-md px-3 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100/60 hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700/70"
          >
            <ArrowLeft aria-hidden className="size-4" />
            {t("backHome")}
          </Link>
          {right}
        </div>
      </div>
    </div>
  );
}
