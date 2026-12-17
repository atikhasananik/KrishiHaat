/**
 * Auth layout: shared structure for authentication pages only.
 * Deliberately no Navbar/Footer (per DESIGN-DIRECTION §11).
 */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <>{children}</>;
}
