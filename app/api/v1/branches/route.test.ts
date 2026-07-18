import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { user, branches } from "@/db/schema";
import { createSignedInUser } from "@/test/auth-helpers";
import { GET, POST } from "./route";

beforeEach(async () => {
  await db.delete(user);
  await db.delete(branches);
});

describe("POST /api/v1/branches", () => {
  it("creates a branch when called by an owner", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });

    const response = await POST(
      new Request("http://localhost/api/v1/branches", {
        method: "POST",
        headers,
        body: JSON.stringify({ name: "Main Branch", address: "1 Gym St" }),
      }),
    );

    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.name).toBe("Main Branch");

    const stored = await db.select().from(branches);
    expect(stored).toHaveLength(1);
  });

  it("rejects the request when there is no session", async () => {
    const response = await POST(
      new Request("http://localhost/api/v1/branches", {
        method: "POST",
        body: JSON.stringify({ name: "Main Branch" }),
      }),
    );

    expect(response.status).toBe(401);
  });

  it("rejects the request when the caller is not an owner", async () => {
    const { headers } = await createSignedInUser({
      name: "Staffer",
      email: "staff@example.com",
      password: "correct-horse-battery",
      role: "staff",
    });

    const response = await POST(
      new Request("http://localhost/api/v1/branches", {
        method: "POST",
        headers,
        body: JSON.stringify({ name: "Main Branch" }),
      }),
    );

    expect(response.status).toBe(403);
  });

  it("rejects invalid input", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });

    const response = await POST(
      new Request("http://localhost/api/v1/branches", {
        method: "POST",
        headers,
        body: JSON.stringify({ name: "" }),
      }),
    );

    expect(response.status).toBe(400);
  });
});

describe("GET /api/v1/branches", () => {
  it("lists branches without requiring a session", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });
    await POST(
      new Request("http://localhost/api/v1/branches", {
        method: "POST",
        headers,
        body: JSON.stringify({ name: "Main Branch" }),
      }),
    );

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toHaveLength(1);
    expect(body[0].name).toBe("Main Branch");
  });
});
