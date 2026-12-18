"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth/auth-client";
import {
  Loader2,
  RefreshCw,
  ShieldCheck,
  ShieldX,
  TriangleAlert,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { RoleBadge } from "@/components/layout/navbar/UserMenu";
import { getInitials, formatDate } from "@/lib/dashboard/format";
import { cn } from "@/lib/utils";
import {
  ApiError,
  listUsers,
  setOperatorVerified,
  type PlatformRole,
  type PlatformUser,
} from "@/lib/api";

const FILTERS: { label: string; value: PlatformRole | undefined }[] = [
  { label: "All", value: undefined },
  { label: "Buyers", value: "user" },
  { label: "Operators", value: "operator" },
  { label: "Admins", value: "admin" },
];

function messageFor(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

function UserAvatar({ user }: { user: PlatformUser }) {
  return (
    <Avatar className="size-9">
      {user.image ? <AvatarImage src={user.image} alt="" /> : null}
      <AvatarFallback className="bg-brand-100 text-xs font-semibold text-brand-900">
        {getInitials(user.name)}
      </AvatarFallback>
    </Avatar>
  );
}

export default function AdminUsersPage() {
  const [role, setRole] = useState<PlatformRole | undefined>(undefined);
  const [users, setUsers] = useState<PlatformUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [target, setTarget] = useState<PlatformUser | null>(null);
  const [verifying, setVerifying] = useState(false);

  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending || !session) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await listUsers(role);
        if (!cancelled) {
          setUsers(data);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(messageFor(loadError, "Could not load users."));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, role, session?.user.id, isPending, session]);

  const refresh = () => setReloadKey((key) => key + 1);
  const chooseFilter = (value: PlatformRole | undefined) => {
    if (value === role) return;
    setUsers(null);
    setError(null);
    setRole(value);
  };

  const confirmVerification = async () => {
    if (!target) return;
    setVerifying(true);
    try {
      const nextVerified = !target.isVerified;
      await setOperatorVerified(target.id, nextVerified);
      toast.success(nextVerified ? "Operator verified" : "Operator unverified");
      setTarget(null);
      refresh();
    } catch (verifyError) {
      toast.error(messageFor(verifyError, "Could not update the account."));
    } finally {
      setVerifying(false);
    }
  };

  const loading = users === null && !error;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title="Users"
        description="Every account on KrishiHaat. Only verified operators can publish harvests."
      />

      <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Filter by role">
        {FILTERS.map((filter) => {
          const active = filter.value === role;
          return (
            <button
              key={filter.label}
              type="button"
              aria-pressed={active}
              onClick={() => chooseFilter(filter.value)}
              className={cn(
                "h-8 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none",
                active
                  ? "border-brand-900 bg-brand-900 text-white"
                  : "border-line bg-white text-muted-foreground hover:border-brand-700/40 hover:text-brand-900",
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white">
        {loading ? (
          <div aria-busy="true" aria-label="Loading users" className="space-y-3 p-5">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-40 max-w-full" />
                  <Skeleton className="h-3 w-56 max-w-full" />
                </div>
                <Skeleton className="hidden h-5 w-16 rounded-full sm:block" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-[#fdecea]">
              <TriangleAlert aria-hidden className="size-5 text-[#b3261e]" strokeWidth={1.7} />
            </span>
            <h2 className="font-display mt-4 text-base font-semibold text-brand-900">
              Users didn&rsquo;t load
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={refresh} className="mt-5 h-9 gap-1.5 text-[13px]">
              <RefreshCw aria-hidden className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : users && users.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No accounts match"
            description="Nothing matches this role filter yet. Try another one."
            action={
              <Button variant="outline" onClick={() => chooseFilter(undefined)} className="h-9 text-[13px]">
                Show all users
              </Button>
            }
          />
        ) : users ? (
          <>
            <div className="hidden md:block">
              <Table>
                <TableCaption className="sr-only">KrishiHaat user accounts</TableCaption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5 text-xs text-muted-foreground">Account</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Role</TableHead>
                    <TableHead className="text-xs text-muted-foreground">District</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Joined</TableHead>
                    <TableHead className="pr-5 text-right text-xs text-muted-foreground">Verification</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="pl-5">
                        <div className="flex items-center gap-3">
                          <UserAvatar user={user} />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink">{user.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell><RoleBadge role={user.role} /></TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {user.district ?? "—"}
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                        {formatDate(user.createdAt)}
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <VerificationCell user={user} onToggle={() => setTarget(user)} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="grid gap-3 p-4 md:hidden">
              {users.map((user) => (
                <li key={user.id} className="rounded-xl border border-line p-3">
                  <div className="flex items-start gap-3">
                    <UserAvatar user={user} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <RoleBadge role={user.role} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">
                      {user.district ?? "No district"} · Joined {formatDate(user.createdAt)}
                    </span>
                    <VerificationCell user={user} onToggle={() => setTarget(user)} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>

      {target ? (
        <AlertDialog open onOpenChange={(open) => !open && !verifying && setTarget(null)}>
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
                  void confirmVerification();
                }}
                className={cn("gap-1.5", target.isVerified && "bg-destructive text-white hover:bg-destructive/90")}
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
      ) : null}
    </div>
  );
}

function VerificationCell({
  user,
  onToggle,
}: {
  user: PlatformUser;
  onToggle: () => void;
}) {
  if (user.role !== "operator") {
    return <span className="text-xs text-muted-foreground">Not applicable</span>;
  }
  return user.isVerified ? (
    <span className="inline-flex items-center gap-2">
      <StatusBadge status="verified" />
      <Button variant="ghost" size="sm" onClick={onToggle} className="h-7 gap-1 text-[11px] text-muted-foreground hover:text-destructive">
        <ShieldX aria-hidden className="size-3" />
        Unverify
      </Button>
    </span>
  ) : (
    <span className="inline-flex items-center gap-2">
      <StatusBadge status="pending" />
      <Button variant="outline" size="sm" onClick={onToggle} className="h-7 gap-1 text-[11px]">
        <ShieldCheck aria-hidden className="size-3" />
        Verify
      </Button>
    </span>
  );
}
