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
    const response = NextResponse.json(
      { id: created.user.id, name: created.user.name, email: created.user.email, role: created.user.role },
      { status: 201 },
    );
    for (const cookie of created.headers.getSetCookie()) {
      response.headers.append("Set-Cookie", cookie);
    }
    return response;
  } catch (error) {
    if (error instanceof OwnerAlreadyExistsError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}
