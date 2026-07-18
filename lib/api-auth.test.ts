import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { user, staff, branches } from "@/db/schema";
import { getSessionUser, getActor, unauthorized, forbidden } from "@/lib/api-auth";
import { createSignedInUser } from "@/test/auth-helpers";

beforeEach(async () => {
  await db.delete(user);
  await db.delete(branches);
});

describe("getSessionUser", () => {
  it("returns null when the request has no session", async () => {
    const result = await getSessionUser(new Headers());

    expect(result).toBeNull();
  });

  it("returns the signed-in user for a request carrying a valid session cookie", async () => {
    const { headers } = await createSignedInUser({
      name: "Jamie Staff",
      email: "jamie@example.com",
      password: "correct-horse-battery",
      role: "staff",
    });

    const result = await getSessionUser(headers);

    expect(result?.email).toBe("jamie@example.com");
  });
});

describe("getActor", () => {
  it("returns an empty permissions array for an owner", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });

    const actor = await getActor(headers);

    expect(actor?.role).toBe("owner");
    expect(actor?.permissions).toEqual([]);
  });

  it("returns the staff profile's granted permissions", async () => {
    const { headers, user: signedInUser } = await createSignedInUser({
      name: "Staffer",
      email: "staff@example.com",
      password: "correct-horse-battery",
      role: "staff",
    });
    await db.insert(staff).values({ userId: signedInUser.id, permissions: ["staff:manage"] });

    const actor = await getActor(headers);

    expect(actor?.permissions).toEqual(["staff:manage"]);
  });

  it("returns an empty permissions array for staff with no profile row yet", async () => {
    const { headers } = await createSignedInUser({
      name: "Staffer",
      email: "staff@example.com",
      password: "correct-horse-battery",
      role: "staff",
    });

    const actor = await getActor(headers);

    expect(actor?.permissions).toEqual([]);
  });

  it("returns null when there is no session", async () => {
    const actor = await getActor(new Headers());

    expect(actor).toBeNull();
  });
});

describe("unauthorized/forbidden", () => {
  it("unauthorized returns a 401 JSON response", async () => {
    const response = unauthorized();

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Unauthorized" });
  });

  it("forbidden returns a 403 JSON response", async () => {
    const response = forbidden();

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "Forbidden" });
  });
});
