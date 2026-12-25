"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export function RetryOpenHarvestsButton() {
  const router = useRouter();
  const t = useTranslations("common");

  return (
    <Button
      variant="outline"
      onClick={() => router.refresh()}
      className="mt-5 h-10 border-brand-900/30 px-5 font-semibold text-brand-900 hover:bg-brand-100 hover:text-brand-900"
    >
      {t("tryAgain")}
    </Button>
  );
}
