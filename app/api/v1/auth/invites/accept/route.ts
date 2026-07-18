import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { db } from "@/lib/db";
import { user, account, invites, members, staff, staffBranches, trainers, trainerBranches } from "@/db/schema";
import { acceptInviteSchema } from "@/schemas/auth";

export async function POST(request: Request) {
  const parsed = acceptInviteSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
  }
  const { token, name, password } = parsed.data;

  const invite = await db.query.invites.findFirst({ where: eq(invites.token, token) });
  if (!invite) {
    return NextResponse.json({ error: "Invite not found" }, { status: 404 });
  }
  if (invite.acceptedAt || invite.expiresAt < new Date()) {
    return NextResponse.json({ error: "Invite is no longer valid" }, { status: 410 });
  }

  const passwordHash = await hashPassword(password);

  const createdUser = await db.transaction(async (tx) => {
    const [createdUser] = await tx
      .insert(user)
      .values({
        id: crypto.randomUUID(),
        name,
        email: invite.email,
        emailVerified: true,
        role: invite.role,
      })
      .returning();

    await tx.insert(account).values({
      id: crypto.randomUUID(),
      userId: createdUser.id,
      accountId: createdUser.id,
      providerId: "credential",
      password: passwordHash,
    });

    if (invite.role === "member") {
      await tx.insert(members).values({ userId: createdUser.id, branchId: invite.branchIds[0] });
    } else if (invite.role === "staff") {
      const [staffRow] = await tx.insert(staff).values({ userId: createdUser.id }).returning();
      await tx
        .insert(staffBranches)
        .values(invite.branchIds.map((branchId) => ({ staffId: staffRow.id, branchId })));
    } else if (invite.role === "trainer") {
      const [trainerRow] = await tx.insert(trainers).values({ userId: createdUser.id }).returning();
      await tx
        .insert(trainerBranches)
        .values(invite.branchIds.map((branchId) => ({ trainerId: trainerRow.id, branchId })));
    }

    await tx.update(invites).set({ acceptedAt: new Date() }).where(eq(invites.id, invite.id));

    return createdUser;
  });

  return NextResponse.json(
    { id: createdUser.id, name: createdUser.name, email: createdUser.email, role: createdUser.role },
    { status: 201 },
  );
}
