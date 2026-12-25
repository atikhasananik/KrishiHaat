import type { PlatformRole, PlatformUser } from "@/lib/api";

export const ROLE_LABEL_KEYS: Record<
  PlatformRole,
  "roleBuyer" | "roleOperator" | "roleAdmin"
> = {
  user: "roleBuyer",
  operator: "roleOperator",
  admin: "roleAdmin",
};

export function roleChangeConsequenceKey(
  user: PlatformUser,
  nextRole: PlatformRole,
) {
  if (nextRole === "admin") {
    return "roleChangeToAdmin";
  }
  if (user.role === "admin") {
    return "roleChangeFromAdmin";
  }
  if (nextRole === "operator") {
    return "roleChangeToOperator";
  }
  return "roleChangeToBuyer";
}
