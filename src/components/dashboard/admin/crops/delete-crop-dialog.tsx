"use client";

import { useState } from "react";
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
          <AlertDialogTitle>Delete “{crop.name}”?</AlertDialogTitle>
          <AlertDialogDescription>
            This cannot be undone. If any harvest uses this crop the server
            will refuse the delete; deactivate it instead to keep history.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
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
                Deleting…
              </>
            ) : (
              "Delete crop"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
