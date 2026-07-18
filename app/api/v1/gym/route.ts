import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, unauthorized, forbidden } from "@/lib/api-auth";
import { hasRole } from "@/lib/permissions";
import { setupGym, GymAlreadySetUpError } from "@/lib/gym-service";
import { gymSetupSchema } from "@/schemas/gym";

export async function GET() {
  const existing = await db.query.gymProfile.findFirst();
  return NextResponse.json({ setupComplete: !!existing });
}

export async function POST(request: Request) {
  const user = await getSessionUser(request.headers);
  if (!user) return unauthorized();
  if (!hasRole(user, ["owner"])) return forbidden();

  const parsed = gymSetupSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
  }

  try {
    const created = await setupGym(parsed.data);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    if (error instanceof GymAlreadySetUpError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}
