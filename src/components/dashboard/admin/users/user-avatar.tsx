import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/dashboard/format";
import type { PlatformUser } from "@/lib/api";

export function UserAvatar({ user }: { user: PlatformUser }) {
  return (
    <Avatar className="size-9">
      {user.image ? <AvatarImage src={user.image} alt="" /> : null}
      <AvatarFallback className="bg-brand-100 text-xs font-semibold text-brand-900">
        {getInitials(user.name)}
      </AvatarFallback>
    </Avatar>
  );
}
