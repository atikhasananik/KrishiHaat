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

export function EditBatchDialog({
  batch,
  onClose,
  onSaved,
}: {
  batch: Batch | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  if (!batch) return null;
  return (
        <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit harvest</DialogTitle>
              <DialogDescription>
                Only open harvests can be edited. Stock already ordered is protected.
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
  if (!batch) return null;
  return (
        <AlertDialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete “{batch.title}”?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes the harvest permanently. Harvests with confirmed orders are refused by the server.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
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
                    Deleting…
                  </>
                ) : (
                  "Delete harvest"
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
  if (!batch) return null;
  return (
        <AlertDialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel “{batch.title}”?</AlertDialogTitle>
              <AlertDialogDescription>
                Paid orders for this harvest become Refund Pending and its
                stock closes. Orders that were never paid are left untouched.
                This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy}>Keep harvest</AlertDialogCancel>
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
                    Cancelling…
                  </>
                ) : (
                  "Cancel harvest"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
  );
}
