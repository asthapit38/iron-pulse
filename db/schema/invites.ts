import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user, userRoleEnum } from "./auth-schema";

export const invites = pgTable("invites", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull(),
  role: userRoleEnum("role").notNull(),
  invitedByUserId: text("invited_by_user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  // Branch ids this invite grants access to once accepted.
  // Exactly one for members, one or more for staff/trainer, empty for owner.
  branchIds: uuid("branch_ids").array().notNull().default([]),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  acceptedAt: timestamp("accepted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const invitesRelations = relations(invites, ({ one }) => ({
  invitedBy: one(user, { fields: [invites.invitedByUserId], references: [user.id] }),
}));
