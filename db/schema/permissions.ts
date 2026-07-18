import { pgEnum } from "drizzle-orm/pg-core";

export const permissionEnum = pgEnum("permission", [
  "pos:sell",
  "pos:refund",
  "pos:manage_inventory",
  "members:manage",
  "members:checkin",
  "bookings:manage",
  "trainers:manage",
  "staff:manage",
  "reports:view",
  "payments:refund",
]);

export type Permission = (typeof permissionEnum.enumValues)[number];
