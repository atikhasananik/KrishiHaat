import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  MoreHorizontal,
  Pencil,
  Trash2,
  Truck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Batch, BatchStatus } from "@/lib/api";

/** Row actions shared by the desktop table and mobile cards (one menu, no duplication). */
export function BatchActionsMenu({
  batch,
  onEdit,
  onCancel,
  onDelete,
  onStatusChange,
}: {
  batch: Batch;
  onEdit: (batch: Batch) => void;
  onCancel: (batch: Batch) => void;
  onDelete: (batch: Batch) => void;
  onStatusChange: (batch: Batch, status: BatchStatus) => void;
}) {
  return (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${batch.title}`} />}
                          >
                            <MoreHorizontal aria-hidden />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem
                              disabled={batch.status !== "open"}
                              onClick={() => onEdit(batch)}
                            >
                              <Pencil aria-hidden />
                              Edit harvest
                            </DropdownMenuItem>
                            <DropdownMenuItem render={<Link href={`/dashboard/operator/my-batches/${batch._id}`} />}>
                              <ClipboardList aria-hidden />
                              View orders
                            </DropdownMenuItem>
                            {batch.status === "open" ? (
                              <DropdownMenuItem onClick={() => void onStatusChange(batch, "dispatched")}>
                                <Truck aria-hidden />
                                Mark dispatched
                              </DropdownMenuItem>
                            ) : null}
                            {batch.status === "dispatched" ? (
                              <DropdownMenuItem onClick={() => void onStatusChange(batch, "delivered")}>
                                <CheckCircle2 aria-hidden />
                                Mark delivered
                              </DropdownMenuItem>
                            ) : null}
                            {batch.status === "open" ? (
                              <DropdownMenuItem variant="destructive" onClick={() => onCancel(batch)}>
                                <XCircle aria-hidden />
                                Cancel harvest
                              </DropdownMenuItem>
                            ) : null}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onClick={() => onDelete(batch)}>
                              <Trash2 aria-hidden />
                              Delete harvest
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
  );
}
