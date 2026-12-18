import { apiFetch, queryString, uploadImageTo } from "./client";

export function uploadProfileImage(file: File) {
  return uploadImageTo("/users/upload-image", file);
}

export type PlatformRole = "user" | "operator" | "admin";

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: PlatformRole;
  isSuperAdmin: boolean;
  phone: string | null;
  district: string | null;
  farmName: string | null;
  isVerified: boolean;
  createdAt: string | null;
}

export interface UsersList {
  users: PlatformUser[];
  currentUserIsSuperAdmin: boolean;
}

export function listUsers(role?: PlatformRole) {
  return apiFetch<UsersList>(`/admin/users${queryString({ role })}`);
}

export function setOperatorVerified(id: string, isVerified: boolean) {
  return apiFetch<PlatformUser>(`/admin/users/${id}/verify`, {
    method: "PATCH",
    body: JSON.stringify({ isVerified }),
  });
}

/** Super-admin-only role change (ADR-005); server enforces all guards. */
export function changeUserRole(id: string, role: PlatformRole) {
  return apiFetch<PlatformUser>(`/admin/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}
