import { pgTable, text, timestamp, uuid, primaryKey } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth-schema";
import { branches } from "./branches";
import { permissionEnum } from "./permissions";

export const trainers = pgTable("trainers", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  permissions: permissionEnum("permissions").array().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const trainerBranches = pgTable(
  "trainer_branches",
  {
    trainerId: uuid("trainer_id")
      .notNull()
      .references(() => trainers.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.trainerId, table.branchId] })],
);

export const trainersRelations = relations(trainers, ({ one, many }) => ({
  user: one(user, { fields: [trainers.userId], references: [user.id] }),
  trainerBranches: many(trainerBranches),
}));

export const trainerBranchesRelations = relations(trainerBranches, ({ one }) => ({
  trainer: one(trainers, { fields: [trainerBranches.trainerId], references: [trainers.id] }),
  branch: one(branches, { fields: [trainerBranches.branchId], references: [branches.id] }),
}));
