import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { user, branches, invites } from "@/db/schema";
import { createSignedInUser } from "@/test/auth-helpers";
import { POST } from "./route";

beforeEach(async () => {
  await db.delete(user);
  await db.delete(branches);
});

async function seedBranch() {
  const [branch] = await db.insert(branches).values({ name: "Main Branch" }).returning();
  return branch;
}

function postInvite(headers: Headers | undefined, body: unknown) {
  return POST(
    new Request("http://localhost/api/v1/auth/invites", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    }),
  );
}

describe("POST /api/v1/auth/invites", () => {
  it("lets an owner invite a member with exactly one branch", async () => {
    const branch = await seedBranch();
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });

    const response = await postInvite(headers, {
      email: "newmember@example.com",
      role: "member",
      branchIds: [branch.id],
    });
    const body = await response.json();

    expect(response.status).toBe(201);
    const [stored] = await db.select().from(invites);
    expect(stored.email).toBe("newmember@example.com");
    expect(stored.token).toBe(body.token);
    expect(stored.acceptedAt).toBeNull();
  });

  it("rejects a member invite without exactly one branch", async () => {
    const branch = await seedBranch();
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });

    const zeroBranches = await postInvite(headers, { email: "a@example.com", role: "member", branchIds: [] });
    const twoBranches = await postInvite(headers, {
      email: "b@example.com",
      role: "member",
      branchIds: [branch.id, branch.id],
    });

    expect(zeroBranches.status).toBe(400);
    expect(twoBranches.status).toBe(400);
  });

  it("rejects a staff/trainer invite with no branches", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });

    const response = await postInvite(headers, { email: "s@example.com", role: "staff", branchIds: [] });

    expect(response.status).toBe(400);
  });

  it("requires a session", async () => {
    const branch = await seedBranch();

    const response = await postInvite(undefined, {
      email: "a@example.com",
      role: "member",
      branchIds: [branch.id],
    });

    expect(response.status).toBe(401);
  });

  it("blocks staff without staff:manage from inviting staff", async () => {
    const { headers } = await createSignedInUser({
      name: "Staffer",
      email: "staff@example.com",
      password: "correct-horse-battery",
      role: "staff",
    });

    const response = await postInvite(headers, { email: "s@example.com", role: "staff", branchIds: [] });

    // Permission check runs before branch-count validation, so this must be 403, not 400.
    expect(response.status).toBe(403);
  });

  it("blocks staff from ever inviting an owner", async () => {
    const { headers } = await createSignedInUser({
      name: "Staffer",
      email: "staff@example.com",
      password: "correct-horse-battery",
      role: "staff",
    });

    const response = await postInvite(headers, { email: "o@example.com", role: "owner", branchIds: [] });

    expect(response.status).toBe(403);
  });

  it("rejects a branchId that doesn't reference a real branch", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });

    const response = await postInvite(headers, {
      email: "a@example.com",
      role: "member",
      branchIds: ["00000000-0000-0000-0000-000000000000"],
    });

    expect(response.status).toBe(400);
  });
});
