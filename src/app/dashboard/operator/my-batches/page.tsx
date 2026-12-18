"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sprout,
  Trash2,
  TriangleAlert,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { RemoteImage } from "@/components/dashboard/shared/remote-image";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { StockProgress } from "@/components/dashboard/shared/stock-progress";
import { BatchForm } from "@/components/dashboard/operator/batch-form";
import { useSession } from "@/lib/auth/auth-client";
import { formatBdt, formatDate } from "@/lib/dashboard/format";
import {
  ApiError,
  deleteBatch,
  listMyBatches,
  transitionBatchStatus,
  type Batch,
  type BatchStatus,
} from "@/lib/api";

function messageFor(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export default function OperatorHarvestsPage() {
  const { data: session } = useSession();
  const verified = !!session?.user.isVerified;

  const [batches, setBatches] = useState<Batch[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState<Batch | null>(null);
  const [deleting, setDeleting] = useState<Batch | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [cancelling, setCancelling] = useState<Batch | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await listMyBatches();
        if (!cancelled) {
          setBatches(data);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(messageFor(loadError, "Could not load your harvests."));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, session?.user.id, session]);

  const refresh = () => setReloadKey((key) => key + 1);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteBatch(deleting._id);
      toast.success("Harvest deleted");
      setDeleting(null);
      refresh();
    } catch (deleteError) {
      toast.error(messageFor(deleteError, "Could not delete the harvest."));
    } finally {
      setDeleteBusy(false);
    }
  };

  const applyStatus = async (batch: Batch, status: BatchStatus) => {
    try {
      await transitionBatchStatus(batch._id, status);
      toast.success(
        status === "dispatched"
          ? "Marked as dispatched"
          : status === "delivered"
            ? "Marked as delivered"
            : "Harvest cancelled",
      );
      refresh();
    } catch (statusError) {
      toast.error(messageFor(statusError, "Could not update the harvest."));
    }
  };

  const confirmCancel = async () => {
    if (!cancelling) return;
    setCancelBusy(true);
    try {
      await transitionBatchStatus(cancelling._id, "cancelled");
      toast.success("Harvest cancelled");
      setCancelling(null);
      refresh();
    } catch (cancelError) {
      toast.error(messageFor(cancelError, "Could not cancel the harvest."));
    } finally {
      setCancelBusy(false);
    }
  };

  const loading = batches === null && !error;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title="My harvests"
        description="Every harvest you have published, with its live stock and pre-orders."
        actions={
          verified ? (
            <Button render={<Link href="/dashboard/operator/add-batch" />} className="h-9 gap-1.5 text-[13px]">
              <Plus aria-hidden className="size-3.5" />
              Add harvest
            </Button>
          ) : (
            <Button disabled title="Available after verification" className="h-9 gap-1.5 text-[13px]">
              <Plus aria-hidden className="size-3.5" />
              Add harvest
            </Button>
          )
        }
      />

      {!verified ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-harvest/35 bg-harvest/10 px-4 py-3.5 text-sm text-[#5c4700]">
          <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <p className="leading-relaxed">
            <span className="font-semibold">Verification pending.</span> An
            admin reviews farmer accounts before harvests can be published.
          </p>
        </div>
      ) : null}

      <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
        {loading ? (
          <div aria-busy="true" aria-label="Loading harvests" className="p-4 md:p-5">
            <div className="grid gap-3 md:hidden" aria-hidden="true">
              {[0, 1, 2].map((row) => (
                <div key={row} className="space-y-2.5 rounded-xl border border-line p-3">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              ))}
            </div>
            <div className="hidden space-y-3 md:block">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-48 max-w-full" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="hidden h-2 w-28 rounded-full sm:block" />
              </div>
            ))}
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-[#fdecea]">
              <TriangleAlert aria-hidden className="size-5 text-[#b3261e]" strokeWidth={1.7} />
            </span>
            <h2 className="font-display mt-4 text-base font-semibold text-brand-900">
              Your harvests didn&rsquo;t load
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={refresh} className="mt-5 h-9 gap-1.5 text-[13px]">
              <RefreshCw aria-hidden className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : batches && batches.length === 0 ? (
          <EmptyState
            icon={Sprout}
            title={verified ? "No harvests published yet" : "Publishing unlocks after verification"}
            description={
              verified
                ? "Publish an upcoming harvest with its crop, date, price and quantity so buyers can pre-order."
                : "Once an admin verifies your farm account, your first harvest can go live."
            }
            action={
              verified ? (
                <Button render={<Link href="/dashboard/operator/add-batch" />} className="h-9 gap-1.5 text-[13px]">
                  <Plus aria-hidden className="size-3.5" />
                  Add harvest
                </Button>
              ) : undefined
            }
          />
        ) : batches ? (
          <>
            <div className="hidden md:block">
              <Table>
                <TableCaption className="sr-only">Your harvests</TableCaption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5 text-xs text-muted-foreground">Harvest</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Picks on</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Stock</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Price</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Status</TableHead>
                    <TableHead className="pr-5 text-right text-xs text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {batches.map((batch) => (
                    <TableRow key={batch._id}>
                      <TableCell className="pl-5">
                        <div className="flex items-center gap-3">
                          <RemoteImage src={batch.image} alt={batch.title} className="size-10 shrink-0 rounded-lg" />
                          <div className="min-w-0">
                            <p className="max-w-56 truncate font-medium text-ink">{batch.title}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {batch.cropName} · {batch.district}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                        {formatDate(batch.harvestDate)}
                      </TableCell>
                      <TableCell>
                        <StockProgress availableKg={batch.availableKg} totalKg={batch.totalKg} />
                      </TableCell>
                      <TableCell className="text-sm font-semibold whitespace-nowrap text-ink tabular-nums">
                        {formatBdt(batch.pricePerKg)}/kg
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={batch.status} />
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${batch.title}`} />}
                          >
                            <MoreHorizontal aria-hidden />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem
                              disabled={batch.status !== "open"}
                              onClick={() => setEditing(batch)}
                            >
                              <Pencil aria-hidden />
                              Edit harvest
                            </DropdownMenuItem>
                            <DropdownMenuItem render={<Link href={`/dashboard/operator/my-batches/${batch._id}`} />}>
                              <ClipboardList aria-hidden />
                              View orders
                            </DropdownMenuItem>
                            {batch.status === "open" ? (
                              <DropdownMenuItem onClick={() => void applyStatus(batch, "dispatched")}>
                                <Truck aria-hidden />
                                Mark dispatched
                              </DropdownMenuItem>
                            ) : null}
                            {batch.status === "dispatched" ? (
                              <DropdownMenuItem onClick={() => void applyStatus(batch, "delivered")}>
                                <CheckCircle2 aria-hidden />
                                Mark delivered
                              </DropdownMenuItem>
                            ) : null}
                            {batch.status === "open" ? (
                              <DropdownMenuItem variant="destructive" onClick={() => setCancelling(batch)}>
                                <XCircle aria-hidden />
                                Cancel harvest
                              </DropdownMenuItem>
                            ) : null}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onClick={() => setDeleting(batch)}>
                              <Trash2 aria-hidden />
                              Delete harvest
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="grid gap-3 p-4 md:hidden">
              {batches.map((batch) => (
                <li key={batch._id} className="rounded-xl border border-line p-3">
                  <div className="flex items-start gap-3">
                    <RemoteImage src={batch.image} alt={batch.title} className="size-11 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{batch.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {batch.cropName} · {batch.district}
                      </p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${batch.title}`} />}
                      >
                        <MoreHorizontal aria-hidden />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem disabled={batch.status !== "open"} onClick={() => setEditing(batch)}>
                          <Pencil aria-hidden />
                          Edit harvest
                        </DropdownMenuItem>
                        <DropdownMenuItem render={<Link href={`/dashboard/operator/my-batches/${batch._id}`} />}>
                          <ClipboardList aria-hidden />
                          View orders
                        </DropdownMenuItem>
                        {batch.status === "open" ? (
                          <DropdownMenuItem onClick={() => void applyStatus(batch, "dispatched")}>
                            <Truck aria-hidden />
                            Mark dispatched
                          </DropdownMenuItem>
                        ) : null}
                        {batch.status === "dispatched" ? (
                          <DropdownMenuItem onClick={() => void applyStatus(batch, "delivered")}>
                            <CheckCircle2 aria-hidden />
                            Mark delivered
                          </DropdownMenuItem>
                        ) : null}
                        {batch.status === "open" ? (
                          <DropdownMenuItem variant="destructive" onClick={() => setCancelling(batch)}>
                            <XCircle aria-hidden />
                            Cancel harvest
                          </DropdownMenuItem>
                        ) : null}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onClick={() => setDeleting(batch)}>
                          <Trash2 aria-hidden />
                          Delete harvest
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <StockProgress availableKg={batch.availableKg} totalKg={batch.totalKg} />
                    <StatusBadge status={batch.status} />
                    <span className="text-xs font-semibold text-ink tabular-nums">
                      {formatBdt(batch.pricePerKg)}/kg
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      Picks {formatDate(batch.harvestDate)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>

      {editing ? (
        <Dialog open onOpenChange={(open) => !open && setEditing(null)}>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit harvest</DialogTitle>
              <DialogDescription>
                Only open harvests can be edited. Stock already ordered is protected.
              </DialogDescription>
            </DialogHeader>
            <BatchForm
              key={editing._id}
              initial={editing}
              onCancel={() => setEditing(null)}
              onSaved={() => {
                setEditing(null);
                refresh();
              }}
            />
          </DialogContent>
        </Dialog>
      ) : null}

      {deleting ? (
        <AlertDialog open onOpenChange={(open) => !open && !deleteBusy && setDeleting(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete “{deleting.title}”?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes the harvest permanently. Harvests with confirmed orders are refused by the server.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleteBusy}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={deleteBusy}
                onClick={(event) => {
                  event.preventDefault();
                  void confirmDelete();
                }}
                className="gap-1.5"
              >
                {deleteBusy ? (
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
      ) : null}

      {cancelling ? (
        <AlertDialog open onOpenChange={(open) => !open && !cancelBusy && setCancelling(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel “{cancelling.title}”?</AlertDialogTitle>
              <AlertDialogDescription>
                Paid orders for this harvest become Refund Pending and its
                stock closes. Orders that were never paid are left untouched.
                This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={cancelBusy}>Keep harvest</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={cancelBusy}
                onClick={(event) => {
                  event.preventDefault();
                  void confirmCancel();
                }}
                className="gap-1.5"
              >
                {cancelBusy ? (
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
      ) : null}
    </div>
  );
}
