import { describe, it, expect } from "vitest";
import { can, hasRole, canInvite } from "@/lib/permissions";

describe("can", () => {
  it("lets an owner perform any permission, even with no permissions assigned", () => {
    const owner = { role: "owner" as const, permissions: [] };

    expect(can(owner, "pos:refund")).toBe(true);
  });

  it("lets staff perform a permission they've been granted", () => {
    const staff = { role: "staff" as const, permissions: ["pos:refund" as const] };

    expect(can(staff, "pos:refund")).toBe(true);
  });

  it("blocks staff from a permission they have not been granted", () => {
    const staff = { role: "staff" as const, permissions: ["pos:sell" as const] };

    expect(can(staff, "pos:refund")).toBe(false);
  });

  it("lets a trainer perform a permission they've been granted", () => {
    const trainer = { role: "trainer" as const, permissions: ["bookings:manage" as const] };

    expect(can(trainer, "bookings:manage")).toBe(true);
  });

  it("blocks a member from any permission, regardless of an empty permissions list", () => {
    const member = { role: "member" as const, permissions: [] };

    expect(can(member, "pos:refund")).toBe(false);
  });
});

describe("hasRole", () => {
  it("returns true when the actor's role is in the allowed list", () => {
    expect(hasRole({ role: "staff" }, ["owner", "staff"])).toBe(true);
  });

  it("returns false when the actor's role is not in the allowed list", () => {
    expect(hasRole({ role: "member" }, ["owner", "staff"])).toBe(false);
  });
});

describe("canInvite", () => {
  it("lets an owner invite anyone, including another owner", () => {
    const owner = { role: "owner" as const, permissions: [] };

    expect(canInvite(owner, "owner")).toBe(true);
    expect(canInvite(owner, "staff")).toBe(true);
    expect(canInvite(owner, "trainer")).toBe(true);
    expect(canInvite(owner, "member")).toBe(true);
  });

  it("lets staff with staff:manage invite staff, but not without it", () => {
    const withPermission = { role: "staff" as const, permissions: ["staff:manage" as const] };
    const withoutPermission = { role: "staff" as const, permissions: [] };

    expect(canInvite(withPermission, "staff")).toBe(true);
    expect(canInvite(withoutPermission, "staff")).toBe(false);
  });

  it("lets staff with trainers:manage invite trainers, but not without it", () => {
    const withPermission = { role: "staff" as const, permissions: ["trainers:manage" as const] };
    const withoutPermission = { role: "staff" as const, permissions: [] };

    expect(canInvite(withPermission, "trainer")).toBe(true);
    expect(canInvite(withoutPermission, "trainer")).toBe(false);
  });

  it("lets staff with members:manage invite members, but not without it", () => {
    const withPermission = { role: "staff" as const, permissions: ["members:manage" as const] };
    const withoutPermission = { role: "staff" as const, permissions: [] };

    expect(canInvite(withPermission, "member")).toBe(true);
    expect(canInvite(withoutPermission, "member")).toBe(false);
  });

  it("never lets staff invite an owner, regardless of permissions", () => {
    const staff = {
      role: "staff" as const,
      permissions: ["staff:manage", "trainers:manage", "members:manage"] as const,
    };

    expect(canInvite({ role: staff.role, permissions: [...staff.permissions] }, "owner")).toBe(false);
  });

  it("never lets a trainer send invites, even with matching permissions", () => {
    const trainer = { role: "trainer" as const, permissions: ["members:manage" as const] };

    expect(canInvite(trainer, "member")).toBe(false);
  });

  it("never lets a member send invites", () => {
    const member = { role: "member" as const, permissions: [] };

    expect(canInvite(member, "member")).toBe(false);
  });
});
