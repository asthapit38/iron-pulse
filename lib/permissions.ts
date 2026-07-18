import type { Permission } from "@/db/schema/permissions";
import type { userRoleEnum } from "@/db/schema/auth-schema";

export type Role = (typeof userRoleEnum.enumValues)[number];

export function can(
  actor: { role: Role; permissions: Permission[] },
  permission: Permission,
): boolean {
  if (actor.role === "owner") return true;
  return actor.permissions.includes(permission);
}

export function hasRole(actor: { role: Role }, allowedRoles: Role[]): boolean {
  return allowedRoles.includes(actor.role);
}

const inviteRequiredPermission: Record<"staff" | "trainer" | "member", Permission> = {
  staff: "staff:manage",
  trainer: "trainers:manage",
  member: "members:manage",
};

export function canInvite(
  actor: { role: Role; permissions: Permission[] },
  targetRole: Role,
): boolean {
  if (actor.role === "owner") return true;
  if (actor.role !== "staff") return false;
  if (targetRole === "owner") return false;
  return can(actor, inviteRequiredPermission[targetRole]);
}
