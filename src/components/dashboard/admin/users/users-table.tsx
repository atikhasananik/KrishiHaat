import { Lock, ShieldCheck, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { RoleBadge } from "@/components/layout/navbar/UserMenu";
import { formatDate } from "@/lib/dashboard/format";
import type { PlatformRole, PlatformUser } from "@/lib/api";
import { ROLE_LABELS } from "./role-labels";
import { UserAvatar } from "./user-avatar";

export function UsersTable({
  users,
  currentUserId,
  onRequestChangeRole,
  onToggleVerify,
}: {
  users: PlatformUser[];
  currentUserId?: string;
  onRequestChangeRole: (user: PlatformUser, role: PlatformRole) => void;
  onToggleVerify: (user: PlatformUser) => void;
}) {
  return (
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
                          onRequestChange={onRequestChangeRole}
                        />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {user.district ?? "—"}
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                        {formatDate(user.createdAt)}
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <VerificationCell user={user} onToggle={() => onToggleVerify(user)} />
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
                      onRequestChange={onRequestChangeRole}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">
                      {user.district ?? "No district"} · Joined {formatDate(user.createdAt)}
                    </span>
                    <VerificationCell user={user} onToggle={() => onToggleVerify(user)} />
                  </div>
                </li>
              ))}
            </ul>
    </>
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
