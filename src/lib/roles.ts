import { userRoleEnum, type UserRole } from "@/db/schema";

export const USER_ROLES = userRoleEnum.enumValues;

export const ROLE_LABELS: Record<UserRole, string> = {
  user: "User",
  admin: "Admin",
  super_admin: "Super Admin",
};

export function canAccessDashboard(role?: string | null): boolean {
  return role === "admin" || role === "super_admin";
}

export function getVisibleRolesForViewer(
  viewerRole?: string | null,
): UserRole[] {
  if (viewerRole === "super_admin") {
    return ["user", "admin"];
  }
  if (viewerRole === "admin") {
    return ["user"];
  }
  return [];
}
