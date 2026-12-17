import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/shell/dashboard-shell";

/**
 * Independent dashboard layout (no public Navbar/Footer). The client
 * guard handles redirects as UX only; the Express API stays the
 * security boundary.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <DashboardShell>{children}</DashboardShell>
    </ProtectedRoute>
  );
}
