import { BackToTopButton } from "@/components/layout/footer/BackToTopButton";
import { Footer } from "@/components/layout/footer/Footer";
import { Navbar } from "@/components/layout/navbar/Navbar";

/**
 * Public layout: Navbar + Footer + BackToTopButton for public pages
 * (home, batches, etc.). Auth pages use (auth); the Krishi AI chat uses
 * its own footer-less (ai) layout.
 */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Navbar />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <Footer />
      <BackToTopButton />
    </>
  );
}
