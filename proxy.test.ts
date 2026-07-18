import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { user, branches, gymProfile } from "@/db/schema";
import { createSignedInUser } from "@/test/auth-helpers";
import { proxy } from "./proxy";

beforeEach(async () => {
  await db.delete(branches);
  await db.delete(gymProfile);
  await db.delete(user);
});

function requestTo(path: string, headers?: Headers) {
  return new NextRequest(new URL(path, "http://localhost"), { headers });
}

describe("proxy", () => {
  it("redirects an owner with no gym profile away from / to /setup/gym", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });

    const response = await proxy(requestTo("/", headers));

    expect(response?.status).toBe(307);
    expect(response?.headers.get("location")).toBe("http://localhost/setup/gym");
  });

  it("lets an owner with no gym profile reach /setup/gym", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });

    const response = await proxy(requestTo("/setup/gym", headers));

    expect(response?.headers.get("location")).toBeNull();
  });

  it("redirects an owner with a gym profile away from /setup/gym to /", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });
    await db.insert(gymProfile).values({ name: "Iron Pulse" });

    const response = await proxy(requestTo("/setup/gym", headers));

    expect(response?.status).toBe(307);
    expect(response?.headers.get("location")).toBe("http://localhost/");
  });

  it("lets an owner with a gym profile reach /", async () => {
    const { headers } = await createSignedInUser({
      name: "Owner",
      email: "owner@example.com",
      password: "correct-horse-battery",
      role: "owner",
    });
    await db.insert(gymProfile).values({ name: "Iron Pulse" });

    const response = await proxy(requestTo("/", headers));

    expect(response?.headers.get("location")).toBeNull();
  });

  it("does not gate non-owner roles", async () => {
    const { headers } = await createSignedInUser({
      name: "Staffer",
      email: "staff@example.com",
      password: "correct-horse-battery",
      role: "staff",
    });

    const response = await proxy(requestTo("/", headers));

    expect(response?.headers.get("location")).toBeNull();
  });

  it("does not gate anonymous requests", async () => {
    const response = await proxy(requestTo("/"));

    expect(response?.headers.get("location")).toBeNull();
  });
});
