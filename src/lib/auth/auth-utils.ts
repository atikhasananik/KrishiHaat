import type { NavbarUser } from "@/components/layout/navbar/UserMenu";

export type AppRole = "user" | "operator" | "admin";

/** Better Auth user shape (subset) as returned to the client. */
interface AuthUserLike {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
}

/** Map a Better Auth user to the navbar identity, normalising the role. */
export function toNavbarUser(user: AuthUserLike): NavbarUser {
  const role: AppRole =
    user.role === "operator"
      ? "operator"
      : user.role === "admin"
        ? "admin"
        : "user";
  return {
    name: user.name ?? "Account",
    email: user.email ?? undefined,
    image: user.image ?? null,
    role,
  };
}

/** Only same-origin relative paths are safe redirect targets (never open redirects). */
export function isSafeReturnTo(path: string | null): path is string {
  return !!path && path.startsWith("/") && !path.startsWith("//");
}
