import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

/** Admin-only subtree guard (UX; server enforces). */
export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute allowedRoles={["admin"]}>{children}</ProtectedRoute>;
}
