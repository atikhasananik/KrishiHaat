"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth/auth-client";
import {
  ArrowRight,
  Loader2,
  Lock,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  changeUserRole,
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

const ROLE_LABELS: Record<PlatformRole, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
};

/** Plain-language consequence shown in the role-change confirmation. */
function roleChangeConsequence(user: PlatformUser, nextRole: PlatformRole) {
  const resetNote = user.isVerified ? " Their verification resets." : "";
  if (nextRole === "admin") {
    return `They gain full admin access, including managing users, crops and batches.${resetNote}`;
  }
  if (user.role === "admin") {
    return `They will immediately lose admin access and move to the ${ROLE_LABELS[nextRole].toLowerCase()} dashboard.${resetNote}`;
  }
  if (nextRole === "operator") {
    return `They will use the operator dashboard and must be verified before publishing harvests.${resetNote}`;
  }
  return `They will use the buyer dashboard and lose operator tools. Existing harvests and orders stay in the platform history.${resetNote}`;
}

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
  const [currentUserIsSuperAdmin, setCurrentUserIsSuperAdmin] = useState(false);
  const [roleTarget, setRoleTarget] = useState<PlatformUser | null>(null);
  const [pendingRole, setPendingRole] = useState<PlatformRole | null>(null);
  const [changingRole, setChangingRole] = useState(false);

  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending || !session) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await listUsers(role);
        if (!cancelled) {
          setUsers(data.users);
          setCurrentUserIsSuperAdmin(data.currentUserIsSuperAdmin);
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

  const currentUserId = session?.user.id;

  const requestRoleChange = (user: PlatformUser, nextRole: PlatformRole) => {
    if (nextRole === user.role) return;
    if (!currentUserIsSuperAdmin) {
      const superAdmin = users?.find((u) => u.isSuperAdmin);
      toast.error(
        superAdmin
          ? `Only the super admin (${superAdmin.email}) can change account roles.`
          : "Only the super admin can change account roles.",
      );
      return;
    }
    setRoleTarget(user);
    setPendingRole(nextRole);
  };

  const closeRoleDialog = () => {
    if (changingRole) return;
    setRoleTarget(null);
    setPendingRole(null);
  };

  const confirmRoleChange = async () => {
    if (!roleTarget || !pendingRole) return;
    setChangingRole(true);
    try {
      await changeUserRole(roleTarget.id, pendingRole);
      toast.success(
        `Role changed — ${roleTarget.name} is now ${ROLE_LABELS[pendingRole]}`,
      );
      setRoleTarget(null);
      setPendingRole(null);
      refresh();
    } catch (changeError) {
      toast.error(messageFor(changeError, "Could not change the role."));
    } finally {
      setChangingRole(false);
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

      {users !== null && !currentUserIsSuperAdmin ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Only the super admin can change account roles. You can still
          verify operators.
        </p>
      ) : null}

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white">
        {loading ? (
          <div aria-busy="true" aria-label="Loading users" className="p-4 lg:p-5">
            <div className="grid gap-3 lg:hidden" aria-hidden="true">
              {[0, 1, 2].map((row) => (
                <div key={row} className="space-y-2.5 rounded-xl border border-line p-3">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              ))}
            </div>
            <div className="hidden space-y-3 lg:block">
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
            <div className="hidden lg:block">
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
                      <TableCell className="max-w-44 pl-5">
                        <div className="flex items-center gap-3">
                          <UserAvatar user={user} />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink">{user.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <RoleCell
                          user={user}
                          currentUserId={currentUserId}
                          onRequestChange={requestRoleChange}
                        />
                      </TableCell>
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

            <ul className="grid gap-3 p-4 lg:hidden">
              {users.map((user) => (
                <li key={user.id} className="rounded-xl border border-line p-3">
                  <div className="flex flex-wrap items-start gap-3">
                    <UserAvatar user={user} />
                    <div className="min-w-0 flex-1 basis-40">
                      <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <RoleCell
                      user={user}
                      currentUserId={currentUserId}
                      onRequestChange={requestRoleChange}
                    />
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

      {roleTarget && pendingRole ? (
        <AlertDialog
          open
          onOpenChange={(open) => !open && closeRoleDialog()}
        >
          <AlertDialogContent size="lg">
            <AlertDialogHeader>
              <AlertDialogTitle>
                Change {roleTarget.name}&rsquo;s role?
              </AlertDialogTitle>
              <AlertDialogDescription>
                {roleChangeConsequence(roleTarget, pendingRole)}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex flex-col gap-3 rounded-xl border border-line bg-sand/50 px-4 py-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <UserAvatar user={roleTarget} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {roleTarget.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {roleTarget.email}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-center sm:self-auto">
                <RoleBadge
                  role={roleTarget.role}
                  superAdmin={roleTarget.isSuperAdmin}
                />
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground"
                />
                <RoleBadge role={pendingRole} />
              </div>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={changingRole}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={changingRole}
                onClick={(event) => {
                  event.preventDefault();
                  void confirmRoleChange();
                }}
                className={cn(
                  "gap-1.5",
                  roleTarget.role === "admin" &&
                    pendingRole !== "admin" &&
                    "bg-destructive text-white hover:bg-destructive/90",
                )}
              >
                {changingRole ? (
                  <>
                    <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                    Changing role…
                  </>
                ) : (
                  `Change role to ${ROLE_LABELS[pendingRole]}`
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

/**
 * Role display/control for one row. Every admin sees the select; for
 * regular admins the page-level handler answers with an explanation
 * toast (role changes are super-admin only, ADR-005) and the select
 * stays on the current role. Picking a value as super admin opens the
 * confirmation dialog — the select only moves once the change succeeds
 * and the list refreshes. The super admin row and the actor's own row
 * are locked.
 */
function RoleCell({
  user,
  currentUserId,
  onRequestChange,
}: {
  user: PlatformUser;
  currentUserId?: string;
  onRequestChange: (user: PlatformUser, role: PlatformRole) => void;
}) {
  const isSelf = user.id === currentUserId;

  if (user.isSuperAdmin || isSelf) {
    return (
      <span className="inline-flex items-center gap-1.5">
        <RoleBadge role={user.role} superAdmin={user.isSuperAdmin} />
        {isSelf ? (
          <span className="text-[11px] text-muted-foreground">You</span>
        ) : null}
        {user.isSuperAdmin ? (
          <>
            <Lock aria-hidden className="size-3 text-muted-foreground" />
            <span className="sr-only">Role protected</span>
          </>
        ) : null}
      </span>
    );
  }

  return (
    <Select
      value={user.role}
      onValueChange={(value) =>
        onRequestChange(user, value as PlatformRole)
      }
    >
      <SelectTrigger
        className="h-8 w-32 text-xs"
        aria-label={`Change role for ${user.name}`}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {(Object.entries(ROLE_LABELS) as [PlatformRole, string][]).map(
          ([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ),
        )}
      </SelectContent>
    </Select>
  );
}
