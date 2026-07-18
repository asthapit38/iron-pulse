import { z } from "zod";
import { userRoleEnum } from "@/db/schema/auth-schema";

const password = z.string().min(8).max(128);
const name = z.string().min(1).max(200);
const email = z.email();
const role = z.enum(userRoleEnum.enumValues);

export const bootstrapOwnerSchema = z.object({
  name,
  email,
  password,
});
export type BootstrapOwnerInput = z.infer<typeof bootstrapOwnerSchema>;

export const registerMemberSchema = z.object({
  name,
  email,
  password,
  branchId: z.uuid(),
});
export type RegisterMemberInput = z.infer<typeof registerMemberSchema>;

export const createInviteSchema = z.object({
  email,
  role,
  branchIds: z.array(z.uuid()),
});
export type CreateInviteInput = z.infer<typeof createInviteSchema>;

export const acceptInviteSchema = z.object({
  token: z.string().min(1),
  name,
  password,
});
export type AcceptInviteInput = z.infer<typeof acceptInviteSchema>;

export const createBranchSchema = z.object({
  name,
  address: z.string().max(500).optional(),
  phone: z.string().max(50).optional(),
});
export type CreateBranchInput = z.infer<typeof createBranchSchema>;
