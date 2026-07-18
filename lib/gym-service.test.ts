import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { gymProfile, branches } from "@/db/schema";
import { setupGym, GymAlreadySetUpError } from "@/lib/gym-service";

beforeEach(async () => {
  await db.delete(branches);
  await db.delete(gymProfile);
});

describe("setupGym", () => {
  it("creates the gym profile and the first branch together", async () => {
    const result = await setupGym({
      name: "Iron Pulse Fitness",
      contactEmail: "hello@ironpulse.gym",
      contactPhone: "555-0100",
      branch: {
        address: "123 Main St",
        phone: "555-0101",
      },
    });

    expect(result.gymProfile.name).toBe("Iron Pulse Fitness");
    expect(result.gymProfile.contactEmail).toBe("hello@ironpulse.gym");
    expect(result.branch.name).toBe("Iron Pulse Fitness");
    expect(result.branch.address).toBe("123 Main St");

    const profiles = await db.select().from(gymProfile);
    expect(profiles).toHaveLength(1);

    const branchRows = await db.select().from(branches);
    expect(branchRows).toHaveLength(1);
  });

  it("rejects setup once a gym profile already exists", async () => {
    await setupGym({
      name: "First Gym",
      branch: { address: "1 First St" },
    });

    await expect(
      setupGym({
        name: "Second Gym",
        branch: { address: "2 Second St" },
      }),
    ).rejects.toThrow(GymAlreadySetUpError);

    const profiles = await db.select().from(gymProfile);
    expect(profiles).toHaveLength(1);
  });
});
