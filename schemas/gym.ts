import { z } from "zod";

const dayHoursSchema = z.object({
  open: z.string(),
  close: z.string(),
  closed: z.boolean(),
});

const openingHoursSchema = z.object({
  mon: dayHoursSchema,
  tue: dayHoursSchema,
  wed: dayHoursSchema,
  thu: dayHoursSchema,
  fri: dayHoursSchema,
  sat: dayHoursSchema,
  sun: dayHoursSchema,
});

export const gymSetupSchema = z.object({
  name: z.string().min(1).max(200),
  contactEmail: z.email().optional(),
  contactPhone: z.string().max(50).optional(),
  branch: z.object({
    address: z.string().min(1).max(500),
    phone: z.string().max(50).optional(),
    openingHours: openingHoursSchema.optional(),
  }),
});
export type GymSetupInput = z.infer<typeof gymSetupSchema>;
