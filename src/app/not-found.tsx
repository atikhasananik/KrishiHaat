import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Sprout } from "lucide-react";
import { NavbarLogo } from "@/components/layout/navbar/NavbarLogo";
import { NotFoundIllustration } from "@/components/not-found/NotFoundIllustration";
import { Button } from "@/components/ui/button";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("system");
  return {
    title: t("notFoundMetadataTitle"),
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function NotFound() {
  const t = await getTranslations("system");
  return (
    <main
      id="main"
      className="relative flex min-h-dvh flex-col overflow-hidden bg-background"
    >
      {/* Soft field-horizon decoration */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-brand-100/70 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-brand-100/60 blur-3xl"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 md:px-6 xl:px-8">
        <NavbarLogo />
      </header>

      <section className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-10 text-center md:px-6 md:py-16">
        <NotFoundIllustration className="w-full max-w-[340px] sm:max-w-[400px]" />

        <p
          aria-hidden
          className="font-display mt-4 bg-gradient-to-b from-brand-900 to-brand-700 bg-clip-text text-[clamp(4.5rem,14vw,8.5rem)] leading-none font-bold tracking-[-0.04em] text-transparent select-none"
        >
          404
        </p>

        <h1 className="font-display mt-2 max-w-2xl text-3xl leading-tight font-bold tracking-[-0.02em] text-brand-900 sm:text-4xl md:text-[44px]">
          {t("notFoundTitle")}
        </h1>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
          {t("notFoundDescription")}
        </p>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Button
            render={<Link href="/" />}
            className="h-11 w-full gap-2 bg-primary px-6 text-[15px] text-white hover:bg-brand-950 sm:w-auto"
          >
            <ArrowLeft aria-hidden className="size-4" />
            {t("backHome")}
          </Button>
          <Button
            variant="secondary"
            render={<Link href="/batches" />}
            className="h-11 w-full gap-2 px-6 text-[15px] sm:w-auto"
          >
            <Sprout aria-hidden className="size-4" />
            {t("exploreBatches")}
          </Button>
        </div>
      </section>
    </main>
  );
}
