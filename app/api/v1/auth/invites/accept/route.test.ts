import { describe, it, expect, beforeEach } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user, branches, invites, members, staff, staffBranches, trainers, trainerBranches } from "@/db/schema";
import { POST } from "./route";

beforeEach(async () => {
  await db.delete(user);
  await db.delete(branches);
  await db.delete(invites);
});

async function seedBranches(count: number) {
  const rows = await db
    .insert(branches)
    .values(Array.from({ length: count }, (_, i) => ({ name: `Branch ${i + 1}` })))
    .returning();
  return rows;
}

async function seedInvite(overrides: Partial<typeof invites.$inferInsert> = {}) {
  const [invite] = await db
    .insert(invites)
    .values({
      email: "invitee@example.com",
      role: "member",
      invitedByUserId: (await seedOwner()).id,
      branchIds: [],
      token: crypto.randomUUID(),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60),
      ...overrides,
    })
    .returning();
  return invite;
}

async function seedOwner() {
  const [owner] = await db
    .insert(user)
    .values({ id: crypto.randomUUID(), name: "Owner", email: "owner@example.com", role: "owner", emailVerified: true })
    .returning();
  return owner;
}

function acceptInvite(body: unknown) {
  return POST(
    new Request("http://localhost/api/v1/auth/invites/accept", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
}

describe("POST /api/v1/auth/invites/accept", () => {
  it("accepts a member invite and creates the member profile scoped to the invited branch", async () => {
    const [branch] = await seedBranches(1);
    const invite = await seedInvite({ role: "member", branchIds: [branch.id] });

    const response = await acceptInvite({ token: invite.token, name: "New Member", password: "correct-horse-battery" });
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.role).toBe("member");

    const [memberRow] = await db.select().from(members).where(eq(members.userId, body.id));
    expect(memberRow.branchId).toBe(branch.id);

    const [acceptedInvite] = await db.select().from(invites).where(eq(invites.id, invite.id));
    expect(acceptedInvite.acceptedAt).not.toBeNull();
  });

  it("accepts a staff invite and creates staff_branches rows for every invited branch", async () => {
    const branchRows = await seedBranches(2);
    const invite = await seedInvite({ role: "staff", branchIds: branchRows.map((b) => b.id) });

    const response = await acceptInvite({ token: invite.token, name: "New Staffer", password: "correct-horse-battery" });
    const body = await response.json();

    expect(response.status).toBe(201);
    const [staffRow] = await db.select().from(staff).where(eq(staff.userId, body.id));
    const links = await db.select().from(staffBranches).where(eq(staffBranches.staffId, staffRow.id));
    expect(links).toHaveLength(2);
  });

  it("accepts a trainer invite and creates trainer_branches rows", async () => {
    const [branch] = await seedBranches(1);
    const invite = await seedInvite({ role: "trainer", branchIds: [branch.id] });

    const response = await acceptInvite({ token: invite.token, name: "New Trainer", password: "correct-horse-battery" });
    const body = await response.json();

    const [trainerRow] = await db.select().from(trainers).where(eq(trainers.userId, body.id));
    const links = await db.select().from(trainerBranches).where(eq(trainerBranches.trainerId, trainerRow.id));
    expect(links).toHaveLength(1);
  });

  it("accepts an owner invite without creating a branch-scoped profile row", async () => {
    const invite = await seedInvite({ role: "owner", branchIds: [] });

    const response = await acceptInvite({ token: invite.token, name: "Co-owner", password: "correct-horse-battery" });
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.role).toBe("owner");
  });

  it("rejects an unknown token with 404", async () => {
    const response = await acceptInvite({ token: "does-not-exist", name: "X", password: "correct-horse-battery" });

    expect(response.status).toBe(404);
  });

  it("rejects an expired invite with 410", async () => {
    const invite = await seedInvite({ expiresAt: new Date(Date.now() - 1000) });

    const response = await acceptInvite({ token: invite.token, name: "X", password: "correct-horse-battery" });

    expect(response.status).toBe(410);
  });

  it("rejects an already-accepted invite with 410", async () => {
    const invite = await seedInvite({ acceptedAt: new Date() });

    const response = await acceptInvite({ token: invite.token, name: "X", password: "correct-horse-battery" });

    expect(response.status).toBe(410);
  });
});
