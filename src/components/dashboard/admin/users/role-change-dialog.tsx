import { ArrowRight, Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { RoleBadge } from "@/components/layout/navbar/UserMenu";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { PlatformRole, PlatformUser } from "@/lib/api";
import { roleChangeConsequenceKey } from "./role-labels";
import { UserAvatar } from "./user-avatar";

export function RoleChangeDialog({
  target,
  pendingRole,
  changing,
  onClose,
  onConfirm,
}: {
  target: PlatformUser | null;
  pendingRole: PlatformRole | null;
  changing: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const t = useTranslations("adminDashboard");
  const tCommon = useTranslations("common");
  if (!target || !pendingRole) return null;
  return (
        <AlertDialog
          open
          onOpenChange={(open) => !open && onClose()}
        >
          <AlertDialogContent size="lg">
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t("changeRoleConfirmation", { name: target.name })}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t(roleChangeConsequenceKey(target, pendingRole), {
                  role: tCommon(
                    pendingRole === "user"
                      ? "roleBuyer"
                      : pendingRole === "operator"
                        ? "roleOperator"
                        : "roleAdmin",
                  ),
                  resetNote: target.isVerified ? t("verificationResetNote") : "",
                })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex flex-col gap-3 rounded-xl border border-line bg-sand/50 px-4 py-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <UserAvatar user={target} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {target.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {target.email}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-center sm:self-auto">
                <RoleBadge
                  role={target.role}
                  superAdmin={target.isSuperAdmin}
                />
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground"
                />
                <RoleBadge role={pendingRole} />
              </div>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={changing}>
                {t("cancel")}
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={changing}
                onClick={(event) => {
                  event.preventDefault();
                  void onConfirm();
                }}
                className={cn(
                  "gap-1.5",
                  target.role === "admin" &&
                    pendingRole !== "admin" &&
                    "bg-destructive text-destructive-foreground hover:bg-destructive/90",
                )}
              >
                {changing ? (
                  <>
                    <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                    {t("changingRole")}
                  </>
                ) : (
                  t("changeRoleTo", {
                    role: tCommon(
                      pendingRole === "user"
                        ? "roleBuyer"
                        : pendingRole === "operator"
                          ? "roleOperator"
                          : "roleAdmin",
                    ),
                  })
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
  );
}
