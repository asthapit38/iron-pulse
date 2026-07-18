import { describe, it, expect, beforeEach } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user, account } from "@/db/schema";
import { bootstrapOwner, OwnerAlreadyExistsError } from "@/lib/auth-service";
import { verifyPassword } from "better-auth/crypto";

beforeEach(async () => {
  await db.delete(user);
});

describe("bootstrapOwner", () => {
  it("creates the first owner account with a verified email and a working password", async () => {
    const created = await bootstrapOwner({
      name: "Gym Owner",
      email: "owner@example.com",
      password: "correct-horse-battery-staple",
    });

    expect(created.user.role).toBe("owner");
    expect(created.user.emailVerified).toBe(true);

    const [storedAccount] = await db
      .select()
      .from(account)
      .where(eq(account.userId, created.user.id));

    expect(storedAccount).toBeDefined();
    expect(storedAccount.providerId).toBe("credential");
    const passwordMatches = await verifyPassword({
      hash: storedAccount.password!,
      password: "correct-horse-battery-staple",
    });
    expect(passwordMatches).toBe(true);
  });

  it("signs the owner in, returning a session cookie", async () => {
    const { headers } = await bootstrapOwner({
      name: "Gym Owner",
      email: "owner@example.com",
      password: "correct-horse-battery-staple",
    });

    const setCookie = headers.getSetCookie();
    expect(setCookie.some((entry) => entry.includes("better-auth.session_token"))).toBe(true);
  });

  it("rejects bootstrapping a second owner once one already exists", async () => {
    await bootstrapOwner({
      name: "First Owner",
      email: "first@example.com",
      password: "correct-horse-battery-staple",
    });

    await expect(
      bootstrapOwner({
        name: "Second Owner",
        email: "second@example.com",
        password: "correct-horse-battery-staple",
      }),
    ).rejects.toThrow(OwnerAlreadyExistsError);

    const owners = await db.select().from(user).where(eq(user.role, "owner"));
    expect(owners).toHaveLength(1);
  });
});
