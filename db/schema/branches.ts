import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { staffBranches } from "./staff";
import { trainerBranches } from "./trainers";
import { members } from "./members";

export const branches = pgTable("branches", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  address: text("address"),
  phone: text("phone"),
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
