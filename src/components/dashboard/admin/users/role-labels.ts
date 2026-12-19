import type { PlatformRole, PlatformUser } from "@/lib/api";

export const ROLE_LABELS: Record<PlatformRole, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
};

/** Plain-language consequence shown in the role-change confirmation. */
export function roleChangeConsequence(user: PlatformUser, nextRole: PlatformRole) {
  const resetNote = user.isVerified ? " Their verification resets." : "";
  if (nextRole === "admin") {
    return `They gain full admin access, including managing users, crops and batches.${resetNote}`;
  }
  if (user.role === "admin") {
    return `They will immediately lose admin access and move to the ${ROLE_LABELS[nextRole].toLowerCase()} dashboard.${resetNote}`;
  }
  if (nextRole === "operator") {
    return `They will use the operator dashboard and must be verified before publishing harvests.${resetNote}`;
  }
  return `They will use the buyer dashboard and lose operator tools. Existing harvests and orders stay in the platform history.${resetNote}`;
}
