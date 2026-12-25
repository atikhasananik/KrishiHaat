import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { BatchesBrowser } from "@/components/batches/batches-browser";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("batches");
  return buildPageMetadata({
    title: t("metadataTitle"),
    description: t("metadataDescription"),
    path: "/batches",
    keywords: [
      "harvest batches",
      "open harvests",
      "pre-order fresh produce",
      "fresh produce Bangladesh",
    ],
  });
}

export default async function BatchesPage() {
  const t = await getTranslations("batches");
  const tForms = await getTranslations("forms");
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6 md:py-14 xl:px-8">
      <header>
        <h1 className="font-display text-3xl font-semibold tracking-[-0.01em] text-brand-900 md:text-4xl">
          {t("openHarvests")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
          {t("preorderFresh")}
        </p>
      </header>

      <Suspense
        fallback={
          <div aria-busy="true" aria-label={tForms("loadingHarvests")} className="mt-8 space-y-3">
            <div className="h-11 rounded-lg bg-sand/70" />
            <div className="h-8 w-2/3 rounded-full bg-sand/50" />
            <div className="h-40 rounded-2xl bg-sand/40" />
          </div>
        }
      >
        <BatchesBrowser />
      </Suspense>
    </div>
  );
}
