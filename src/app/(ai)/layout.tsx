import { Navbar } from "@/components/layout/navbar/Navbar";

/**
 * AI layout: site navbar only — deliberately no Footer or BackToTopButton,
 * so `/ai-assistant` is a full-height chat shell (owner direction).
 * The public footer remains on every other public page via `(public)`.
 */
export default function AiLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Navbar />
      <main id="main" className="flex min-h-0 flex-1 flex-col">
        {children}
      </main>
    </>
  );
}
