"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, RefreshCw, ShieldAlert, Sprout, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { BatchesTable } from "@/components/dashboard/operator/my-batches/batches-table";
import {
  CancelBatchDialog,
  DeleteBatchDialog,
  EditBatchDialog,
} from "@/components/dashboard/operator/my-batches/batch-dialogs";
import { useSession } from "@/lib/auth/auth-client";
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
          <BatchesTable
            batches={batches}
            onEdit={setEditing}
            onCancel={setCancelling}
            onDelete={setDeleting}
            onStatusChange={applyStatus}
          />
        ) : null}
      </div>

      <EditBatchDialog
        batch={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          refresh();
        }}
      />

      <DeleteBatchDialog
        batch={deleting}
        busy={deleteBusy}
        onClose={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
      />

      <CancelBatchDialog
        batch={cancelling}
        busy={cancelBusy}
        onClose={() => setCancelling(null)}
        onConfirm={() => void confirmCancel()}
      />
    </div>
  );
}
