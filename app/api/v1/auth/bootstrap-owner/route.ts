import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user } from "@/db/schema";
import { bootstrapOwner, OwnerAlreadyExistsError } from "@/lib/auth-service";
import { bootstrapOwnerSchema } from "@/schemas/auth";

export async function GET() {
  const existingOwner = await db.query.user.findFirst({ where: eq(user.role, "owner") });
  return NextResponse.json({ bootstrapped: !!existingOwner });
}

export async function POST(request: Request) {
  const parsed = bootstrapOwnerSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
  }

  try {
    const created = await bootstrapOwner(parsed.data);
    return NextResponse.json(
      { id: created.id, name: created.name, email: created.email, role: created.role },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof OwnerAlreadyExistsError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}
