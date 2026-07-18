import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { db } from "@/lib/db";
import { user, account } from "@/db/schema";
import { auth } from "@/lib/auth";

export class OwnerAlreadyExistsError extends Error {
  constructor() {
    super("An owner account already exists.");
    this.name = "OwnerAlreadyExistsError";
  }
}

export async function bootstrapOwner(input: { name: string; email: string; password: string }) {
  const existingOwner = await db.query.user.findFirst({
    where: eq(user.role, "owner"),
  });

  if (existingOwner) {
    throw new OwnerAlreadyExistsError();
  }

  const passwordHash = await hashPassword(input.password);

  await db.transaction(async (tx) => {
    const [createdUser] = await tx
      .insert(user)
      .values({
        id: crypto.randomUUID(),
        name: input.name,
        email: input.email,
        emailVerified: true,
        role: "owner",
      })
      .returning();

    await tx.insert(account).values({
      id: crypto.randomUUID(),
      userId: createdUser.id,
      accountId: createdUser.id,
      providerId: "credential",
      password: passwordHash,
    });

    return createdUser;
  });

  const { response, headers } = await auth.api.signInEmail({
    body: { email: input.email, password: input.password },
    returnHeaders: true,
  });

  return { user: response.user, headers };
}
