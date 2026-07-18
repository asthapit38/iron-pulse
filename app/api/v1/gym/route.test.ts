import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { user, branches, gymProfile } from "@/db/schema";
import { createSignedInUser } from "@/test/auth-helpers";
import { GET, POST } from "./route";

beforeEach(async () => {
  await db.delete(branches);
  await db.delete(gymProfile);
  await db.delete(user);
});

function postGym(headers: Headers | undefined, body: unknown) {
  return POST(
    new Request("http://localhost/api/v1/gym", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    }),
  );
}

const validBody = {
  name: "Iron Pulse Fitness",
  contactEmail: "hello@ironpulse.gym",
  branch: { address: "123 Main St" },
};

describe("GET /api/v1/gym", () => {
  it("reports not set up when no gym profile exists", async () => {
    const response = await GET();
    const body = await response.json();

    expect(body).toEqual({ setupComplete: false });
  });

  it("reports set up once a gym profile exists", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });
    await postGym(headers, validBody);

    const response = await GET();
    const body = await response.json();

    expect(body).toEqual({ setupComplete: true });
  });
});

describe("POST /api/v1/gym", () => {
  it("requires a session", async () => {
    const response = await postGym(undefined, validBody);
    expect(response.status).toBe(401);
  });

  it("rejects non-owners", async () => {
    const { headers } = await createSignedInUser({
      name: "Staffer",
      email: "staff@example.com",
      password: "correct-horse-battery",
      role: "staff",
    });

    const response = await postGym(headers, validBody);
    expect(response.status).toBe(403);
  });

  it("rejects invalid input with 400", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });

    const response = await postGym(headers, { name: "", branch: {} });
    expect(response.status).toBe(400);
  });

  it("creates the gym profile and first branch for an owner", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });

    const response = await postGym(headers, validBody);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.gymProfile.name).toBe("Iron Pulse Fitness");
    expect(body.branch.address).toBe("123 Main St");
  });

  it("rejects a second setup attempt with 409", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });
    await postGym(headers, validBody);

    const response = await postGym(headers, {
      name: "Second Gym",
      branch: { address: "2 Second St" },
    });

    expect(response.status).toBe(409);
  });
});
