import { Loader2 } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { PlatformUser } from "@/lib/api";

export function VerifyOperatorDialog({
  target,
  verifying,
  onClose,
  onConfirm,
}: {
  target: PlatformUser | null;
  verifying: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const t = useTranslations("adminDashboard");
  if (!target) return null;
  return (
        <AlertDialog open onOpenChange={(open) => { if (!open && !verifying) onClose(); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t("verifyOperatorConfirmation", {
                  action: target.isVerified ? t("unverify") : t("verify"),
                  name: target.name,
                })}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {target.isVerified
                  ? t("unverifyOperatorDescription")
                  : t("verifyOperatorDescription")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={verifying}>{t("cancel")}</AlertDialogCancel>
              <AlertDialogAction
                disabled={verifying}
                onClick={(event) => {
                  event.preventDefault();
                  void onConfirm();
                }}
                className={cn("gap-1.5", target.isVerified && "bg-destructive text-destructive-foreground hover:bg-destructive/90")}
              >
                {verifying ? (
                  <>
                    <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                    {t("saving")}
                  </>
                ) : target.isVerified ? (
                  t("unverifyOperator")
                ) : (
                  t("verifyOperator")
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
  );
}
