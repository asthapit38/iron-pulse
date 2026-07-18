import { db } from "@/lib/db";
import { gymProfile, branches } from "@/db/schema";
import type { GymSetupInput } from "@/schemas/gym";

export class GymAlreadySetUpError extends Error {
  constructor() {
    super("The gym has already been set up.");
    this.name = "GymAlreadySetUpError";
  }
}

export async function setupGym(input: GymSetupInput) {
  return db.transaction(async (tx) => {
    const existing = await tx.select().from(gymProfile).limit(1);
    if (existing.length > 0) {
      throw new GymAlreadySetUpError();
    }

    const [createdGymProfile] = await tx
      .insert(gymProfile)
      .values({
        name: input.name,
        contactEmail: input.contactEmail,
        contactPhone: input.contactPhone,
      })
      .returning();

    const [createdBranch] = await tx
      .insert(branches)
      .values({
        name: input.name,
        address: input.branch.address,
        phone: input.branch.phone,
        openingHours: input.branch.openingHours,
      })
      .returning();

    return { gymProfile: createdGymProfile, branch: createdBranch };
  });
}
