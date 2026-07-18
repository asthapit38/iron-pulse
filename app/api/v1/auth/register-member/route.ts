import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user, branches, members } from "@/db/schema";
import { auth } from "@/lib/auth";
import { registerMemberSchema } from "@/schemas/auth";

export async function POST(request: Request) {
  const parsed = registerMemberSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
  }
  const { name, email, password, branchId } = parsed.data;

  const branch = await db.query.branches.findFirst({ where: eq(branches.id, branchId) });
  if (!branch) {
    return NextResponse.json({ error: "Branch not found" }, { status: 404 });
  }

  const existingUser = await db.query.user.findFirst({ where: eq(user.email, email) });
  if (existingUser) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }

  const { user: createdUser } = await auth.api.signUpEmail({
    body: { name, email, password },
  });

  await db.insert(members).values({ userId: createdUser.id, branchId });

  return NextResponse.json(
    { id: createdUser.id, name: createdUser.name, email: createdUser.email, role: createdUser.role, branchId },
    { status: 201 },
  );
}
