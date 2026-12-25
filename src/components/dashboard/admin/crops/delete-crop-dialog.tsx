"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Crop } from "@/lib/api";

/** Confirm-before-delete; server may still refuse an in-use crop. */
export function DeleteCropDialog({
  crop,
  onClose,
  onConfirm,
}: {
  crop: Crop;
  onClose: () => void;
  onConfirm: (crop: Crop) => Promise<void>;
}) {
  const t = useTranslations("adminDashboard");
  const [deleting, setDeleting] = useState(false);

  const confirm = async () => {
    setDeleting(true);
    try {
      await onConfirm(crop);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive-soft text-destructive">
            <Trash2 aria-hidden />
          </AlertDialogMedia>
          <AlertDialogTitle>{t("deleteCropConfirmationTitle", { name: crop.name })}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("deleteCropConfirmation")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>{t("cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={(event) => {
              event.preventDefault();
              void confirm();
            }}
            disabled={deleting}
            className="gap-1.5"
          >
            {deleting ? (
              <>
                <Loader2
                  aria-hidden
                  className="animate-spin motion-reduce:animate-none"
                />
                {t("deleting")}
              </>
            ) : (
              t("deleteCrop")
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
