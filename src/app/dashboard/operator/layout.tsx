import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

/** Operator-only subtree guard (UX; server enforces). */
export default function OperatorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute allowedRoles={["operator"]}>{children}</ProtectedRoute>;
}
