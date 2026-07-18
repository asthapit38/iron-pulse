import { pgTable, text, timestamp, uuid, primaryKey } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth-schema";
import { branches } from "./branches";
import { permissionEnum } from "./permissions";

export const staff = pgTable("staff", {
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

export const staffBranches = pgTable(
  "staff_branches",
  {
    staffId: uuid("staff_id")
      .notNull()
      .references(() => staff.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.staffId, table.branchId] })],
);

export const staffRelations = relations(staff, ({ one, many }) => ({
  user: one(user, { fields: [staff.userId], references: [user.id] }),
  staffBranches: many(staffBranches),
}));

export const staffBranchesRelations = relations(staffBranches, ({ one }) => ({
  staff: one(staff, { fields: [staffBranches.staffId], references: [staff.id] }),
  branch: one(branches, { fields: [staffBranches.branchId], references: [branches.id] }),
}));
