import { pgTable, serial, varchar, doublePrecision, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const locations = pgTable("locations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 256 }).notNull(),
  name: varchar("name", { length: 256 }).notNull(),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  timezone: varchar("timezone", { length: 256 }).default("Asia/Kolkata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const preferences = pgTable("preferences", {
  userId: varchar("user_id", { length: 256 }).primaryKey(),
  units: varchar("units", { length: 50 }).default("metric").notNull(),
  minScore: integer("min_score").default(60).notNull(),
  autoRotate: boolean("auto_rotate").default(false).notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const observations = pgTable("observations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 256 }).notNull(),
  targetId: varchar("target_id", { length: 256 }).notNull(),
  targetName: varchar("target_name", { length: 256 }).notNull(),
  notes: varchar("notes", { length: 1024 }),
  observedAt: timestamp("observed_at").defaultNow(),
  locationName: varchar("location_name", { length: 256 }),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  createdAt: timestamp("created_at").defaultNow(),
});
