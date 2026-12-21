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
  if (!target) return null;
  return (
        <AlertDialog open onOpenChange={(open) => { if (!open && !verifying) onClose(); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {target.isVerified ? "Unverify" : "Verify"} {target.name}?
              </AlertDialogTitle>
              <AlertDialogDescription>
                {target.isVerified
                  ? "They keep their existing harvests, but cannot publish or change anything until verified again."
                  : "Verified operators can publish harvests and manage their pre-orders. Confirm you reviewed their farm details first."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={verifying}>Cancel</AlertDialogCancel>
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
                    Saving…
                  </>
                ) : target.isVerified ? (
                  "Unverify operator"
                ) : (
                  "Verify operator"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
  );
}
