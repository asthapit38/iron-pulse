import { pgTable, text, timestamp, uuid, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { staffBranches } from "./staff";
import { trainerBranches } from "./trainers";
import { members } from "./members";

export type DayHours = { open: string; close: string; closed: boolean };
export type OpeningHours = {
  mon: DayHours;
  tue: DayHours;
  wed: DayHours;
  thu: DayHours;
  fri: DayHours;
  sat: DayHours;
  sun: DayHours;
};

export const branches = pgTable("branches", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  address: text("address"),
  phone: text("phone"),
  openingHours: jsonb("opening_hours").$type<OpeningHours>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const branchesRelations = relations(branches, ({ many }) => ({
  staffBranches: many(staffBranches),
  trainerBranches: many(trainerBranches),
  members: many(members),
}));
