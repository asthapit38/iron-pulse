import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { branches } from "@/db/schema";
import { getSessionUser, unauthorized, forbidden } from "@/lib/api-auth";
import { hasRole } from "@/lib/permissions";
import { createBranchSchema } from "@/schemas/auth";

export async function GET() {
  const rows = await db
    .select({ id: branches.id, name: branches.name })
    .from(branches)
    .orderBy(branches.name);

  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const user = await getSessionUser(request.headers);
  if (!user) return unauthorized();
  if (!hasRole(user, ["owner"])) return forbidden();

  const parsed = createBranchSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
  }

  const [created] = await db.insert(branches).values(parsed.data).returning();

  return NextResponse.json(created, { status: 201 });
}
