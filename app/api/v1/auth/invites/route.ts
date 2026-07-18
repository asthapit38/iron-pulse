import { NextResponse } from "next/server";
import { inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { branches, invites } from "@/db/schema";
import { getActor, unauthorized, forbidden } from "@/lib/api-auth";
import { canInvite, type Role } from "@/lib/permissions";
import { createInviteSchema } from "@/schemas/auth";
import { getResend } from "@/lib/resend";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function branchCountValid(role: Role, count: number) {
  if (role === "owner") return count === 0;
  if (role === "member") return count === 1;
  return count >= 1; // staff, trainer
}

export async function POST(request: Request) {
  const actor = await getActor(request.headers);
  if (!actor) return unauthorized();

  const parsed = createInviteSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
  }
  const { email, role, branchIds } = parsed.data;

  if (!canInvite(actor, role)) return forbidden();

  if (!branchCountValid(role, branchIds.length)) {
    return NextResponse.json({ error: "Invalid number of branches for this role" }, { status: 400 });
  }

  if (branchIds.length > 0) {
    const found = await db.select({ id: branches.id }).from(branches).where(inArray(branches.id, branchIds));
    if (found.length !== new Set(branchIds).size) {
      return NextResponse.json({ error: "One or more branches do not exist" }, { status: 400 });
    }
  }

  const token = crypto.randomUUID();
  const [invite] = await db
    .insert(invites)
    .values({
      email,
      role,
      invitedByUserId: actor.id,
      branchIds,
      token,
      expiresAt: new Date(Date.now() + SEVEN_DAYS_MS),
    })
    .returning();

  try {
    await getResend().emails.send({
      from: "Iron Pulse <onboarding@resend.dev>",
      to: email,
      subject: "You've been invited to Iron Pulse",
      html: `<p>Click the link below to accept your invite:</p><p><a href="${process.env.BETTER_AUTH_URL}/invite/accept?token=${token}">Accept invite</a></p>`,
    });
  } catch (error) {
    console.error("Failed to send invite email:", error);
  }

  return NextResponse.json(
    { id: invite.id, token: invite.token, email: invite.email, role: invite.role },
    { status: 201 },
  );
}
