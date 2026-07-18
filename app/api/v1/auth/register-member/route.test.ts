import { describe, it, expect, beforeEach } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user, branches, members } from "@/db/schema";
import { POST } from "./route";

beforeEach(async () => {
  await db.delete(user);
  await db.delete(branches);
});

async function seedBranch() {
  const [branch] = await db.insert(branches).values({ name: "Main Branch" }).returning();
  return branch;
}

describe("POST /api/v1/auth/register-member", () => {
  it("creates a member user and a members profile row scoped to the chosen branch", async () => {
    const branch = await seedBranch();

    const response = await POST(
      new Request("http://localhost/api/v1/auth/register-member", {
        method: "POST",
        body: JSON.stringify({
          name: "New Member",
          email: "member@example.com",
          password: "correct-horse-battery",
          branchId: branch.id,
        }),
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.role).toBe("member");
    expect(body.password).toBeUndefined();

    const [memberRow] = await db.select().from(members).where(eq(members.branchId, branch.id));
    expect(memberRow).toBeDefined();
    expect(memberRow.userId).toBe(body.id);
  });

  it("rejects registration against a branch that doesn't exist", async () => {
    const response = await POST(
      new Request("http://localhost/api/v1/auth/register-member", {
        method: "POST",
        body: JSON.stringify({
          name: "New Member",
          email: "member@example.com",
          password: "correct-horse-battery",
          branchId: "00000000-0000-0000-0000-000000000000",
        }),
      }),
    );

    expect(response.status).toBe(404);
  });

  it("rejects a duplicate email", async () => {
    const branch = await seedBranch();
    const requestBody = JSON.stringify({
      name: "New Member",
      email: "member@example.com",
      password: "correct-horse-battery",
      branchId: branch.id,
    });

    await POST(new Request("http://localhost/api/v1/auth/register-member", { method: "POST", body: requestBody }));
    const response = await POST(
      new Request("http://localhost/api/v1/auth/register-member", { method: "POST", body: requestBody }),
    );

    expect(response.status).toBe(409);
  });

  it("rejects invalid input", async () => {
    const response = await POST(
      new Request("http://localhost/api/v1/auth/register-member", {
        method: "POST",
        body: JSON.stringify({ name: "", email: "not-an-email", password: "short", branchId: "not-a-uuid" }),
      }),
    );

    expect(response.status).toBe(400);
  });
});
