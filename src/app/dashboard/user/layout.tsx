import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

/** Buyer-only subtree guard (UX; server enforces). */
export default function BuyerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute allowedRoles={["user"]}>{children}</ProtectedRoute>;
}
