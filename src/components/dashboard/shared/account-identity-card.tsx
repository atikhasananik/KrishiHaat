import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  RoleBadge,
  type NavbarUser,
} from "@/components/layout/navbar/UserMenu";
import { getInitials } from "@/lib/dashboard/format";
import { DetailList } from "./detail-list";

/**
 * Identity panel shared by the three role homes: who is signed in,
 * with the real session fields (no hardcoded names or roles).
 */
export function AccountIdentityCard({
  user,
  items,
  footer,
}: {
  user: NavbarUser & { phone?: string | null; district?: string | null };
  items: { label: string; value: React.ReactNode }[];
  footer?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 md:p-6">
      <div className="flex items-center gap-3">
        <Avatar className="size-11">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className="bg-brand-100 text-sm font-semibold text-brand-900">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-ink">
            {user.name}
          </p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        <span className="ml-auto shrink-0">
          <RoleBadge role={user.role} />
        </span>
      </div>
      <DetailList className="mt-4" items={items} />
      {footer ? <div className="mt-4">{footer}</div> : null}
    </div>
  );
}
