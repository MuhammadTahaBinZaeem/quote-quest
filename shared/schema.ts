import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name"),
  age: integer("age"),
  gender: text("gender"),
  location: text("location"),
  employment: text("employment"),
  isLocked: boolean("is_locked").default(false),
  lockedAt: timestamp("locked_at"),
  notificationsEnabled: boolean("notifications_enabled").default(false),
  notificationTime: text("notification_time"), // Format: "HH:MM"
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const quotes = pgTable("quotes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  text: text("text").notNull(),
  author: text("author").notNull(),
  category: text("category"),
  numberEntered: integer("number_entered"),
  isPersonalized: boolean("is_personalized").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  type: text("type").notNull(), // 'number_entry', 'profile_update', 'quote_generated'
  description: text("description").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const dailyQuotes = pgTable("daily_quotes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  text: text("text").notNull(),
  author: text("author").notNull(),
  category: text("category"),
  date: text("date").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertQuoteSchema = createInsertSchema(quotes).omit({
  id: true,
  createdAt: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  createdAt: true,
});

export const insertDailyQuoteSchema = createInsertSchema(dailyQuotes).omit({
  id: true,
  createdAt: true,
});

// Profile update schema
export const profileUpdateSchema = z.object({
  name: z.string().optional(),
  age: z.number().min(13).max(120).optional(),
  gender: z.enum(['male', 'female', 'non-binary', 'prefer-not-to-say']).optional(),
  location: z.string().optional(),
  employment: z.enum(['employed', 'unemployed', 'student', 'retired', 'self-employed']).optional(),
});

// Number entry schema
export const numberEntrySchema = z.object({
  number: z.number().min(1).max(100),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Quote = typeof quotes.$inferSelect;
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type DailyQuote = typeof dailyQuotes.$inferSelect;
export type InsertDailyQuote = z.infer<typeof insertDailyQuoteSchema>;
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
export type NumberEntry = z.infer<typeof numberEntrySchema>;

// Stats type
export type UserStats = {
  totalEntries: number;
  daysActive: number;
  isLocked: boolean;
  lockedAt?: string;
  daysBeforeUnlock?: number;
  entriesBeforeUnlock?: number;
};
