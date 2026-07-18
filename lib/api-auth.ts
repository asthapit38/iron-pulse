import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { staff, trainers } from "@/db/schema";
import type { Permission } from "@/db/schema/permissions";
import type { Role } from "@/lib/permissions";

export async function getSessionUser(headers: Headers) {
  const session = await auth.api.getSession({ headers });
  if (!session) return null;
  // better-auth types the `role` additionalField as a generic string; it's actually
  // constrained to our user_role Postgres enum at the DB level.
  return { ...session.user, role: session.user.role as Role };
}

async function getActorPermissions(userId: string, role: Role): Promise<Permission[]> {
  if (role === "staff") {
    const profile = await db.query.staff.findFirst({ where: eq(staff.userId, userId) });
    return profile?.permissions ?? [];
  }
  if (role === "trainer") {
    const profile = await db.query.trainers.findFirst({ where: eq(trainers.userId, userId) });
    return profile?.permissions ?? [];
  }
  return [];
}

/** Session user plus their granted permissions (looked up from the staff/trainer
 * profile row), ready to pass into `can`/`canInvite`. */
export async function getActor(headers: Headers) {
  const sessionUser = await getSessionUser(headers);
  if (!sessionUser) return null;

  const permissions = await getActorPermissions(sessionUser.id, sessionUser.role);
  return { ...sessionUser, permissions };
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
