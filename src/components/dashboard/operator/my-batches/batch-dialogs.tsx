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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BatchForm } from "@/components/dashboard/operator/batch-form";
import type { Batch } from "@/lib/api";
import { useTranslations } from "next-intl";

export function EditBatchDialog({
  batch,
  onClose,
  onSaved,
}: {
  batch: Batch | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const t = useTranslations("operatorDashboard");
  if (!batch) return null;
  return (
        <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>{t("editHarvest")}</DialogTitle>
              <DialogDescription>
                {t("editHarvestDescription")}
              </DialogDescription>
            </DialogHeader>
            <BatchForm
              key={batch._id}
              initial={batch}
              onCancel={onClose}
              onSaved={onSaved}
            />
          </DialogContent>
        </Dialog>
  );
}

export function DeleteBatchDialog({
  batch,
  busy,
  onClose,
  onConfirm,
}: {
  batch: Batch | null;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const t = useTranslations("operatorDashboard");
  if (!batch) return null;
  return (
        <AlertDialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("deleteHarvestQuestion", { title: batch.title })}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("deleteConfirmation")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy}>{t("cancel")}</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={busy}
                onClick={(event) => {
                  event.preventDefault();
                  void onConfirm();
                }}
                className="gap-1.5"
              >
                {busy ? (
                  <>
                    <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                    {t("deleting")}
                  </>
                ) : (
                  t("deleteHarvest")
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
  );
}

export function CancelBatchDialog({
  batch,
  busy,
  onClose,
  onConfirm,
}: {
  batch: Batch | null;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const t = useTranslations("operatorDashboard");
  if (!batch) return null;
  return (
        <AlertDialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("cancelHarvestQuestion", { title: batch.title })}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("cancelConfirmation")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy}>{t("keepHarvest")}</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={busy}
                onClick={(event) => {
                  event.preventDefault();
                  void onConfirm();
                }}
                className="gap-1.5"
              >
                {busy ? (
                  <>
                    <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                    {t("cancelling")}
                  </>
                ) : (
                  t("cancelHarvest")
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
  );
}
