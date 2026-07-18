import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { user } from "@/db/schema";
import { GET, POST } from "./route";

beforeEach(async () => {
  await db.delete(user);
});

describe("GET /api/v1/auth/bootstrap-owner", () => {
  it("reports not bootstrapped when no owner exists", async () => {
    const response = await GET();
    const body = await response.json();

    expect(body).toEqual({ bootstrapped: false });
  });

  it("reports bootstrapped once an owner exists", async () => {
    await POST(
      new Request("http://localhost/api/v1/auth/bootstrap-owner", {
        method: "POST",
        body: JSON.stringify({ name: "Owner", email: "owner@example.com", password: "correct-horse-battery" }),
      }),
    );

    const response = await GET();
    const body = await response.json();

    expect(body).toEqual({ bootstrapped: true });
  });
});

describe("POST /api/v1/auth/bootstrap-owner", () => {
  it("creates the owner and never returns the password hash", async () => {
    const response = await POST(
      new Request("http://localhost/api/v1/auth/bootstrap-owner", {
        method: "POST",
        body: JSON.stringify({ name: "Owner", email: "owner@example.com", password: "correct-horse-battery" }),
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.role).toBe("owner");
    expect(body.email).toBe("owner@example.com");
    expect(body.password).toBeUndefined();
  });

  it("rejects a second bootstrap attempt with 409", async () => {
    await POST(
      new Request("http://localhost/api/v1/auth/bootstrap-owner", {
        method: "POST",
        body: JSON.stringify({ name: "First", email: "first@example.com", password: "correct-horse-battery" }),
      }),
    );

    const response = await POST(
      new Request("http://localhost/api/v1/auth/bootstrap-owner", {
        method: "POST",
        body: JSON.stringify({ name: "Second", email: "second@example.com", password: "correct-horse-battery" }),
      }),
    );

    expect(response.status).toBe(409);
  });

  it("rejects invalid input with 400", async () => {
    const response = await POST(
      new Request("http://localhost/api/v1/auth/bootstrap-owner", {
        method: "POST",
        body: JSON.stringify({ name: "Owner", email: "not-an-email", password: "short" }),
      }),
    );

    expect(response.status).toBe(400);
  });
});
