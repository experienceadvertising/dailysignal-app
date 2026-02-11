import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, date, integer, jsonb, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  contactEmail: text("contact_email"),
  primaryGoal: text("primary_goal"),
  employmentStatus: text("employment_status"),
  industry: text("industry"),
  jobTitle: text("job_title"),
  aiExperienceLevel: text("ai_experience_level"),
  interests: text("interests").array(),
  emailFrequency: text("email_frequency").default("daily"),
  emailNotifications: text("email_notifications").default("enabled"),
  pushNotifications: text("push_notifications").default("disabled"),
  onboardingCompleted: text("onboarding_completed").default("false"),
  lastEmailSentAt: timestamp("last_email_sent_at"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tools = pgTable("tools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(),
  descriptionShort: text("description_short"),
  descriptionLong: text("description_long"),
  logoUrl: text("logo_url"),
  websiteUrl: text("website_url"),
  pricingType: text("pricing_type"),
  difficultyLevel: text("difficulty_level"),
  industries: text("industries").array(),
  features: jsonb("features"),
  createdAt: timestamp("created_at").defaultNow(),
  featuredDate: date("featured_date"),
  source: text("source").default("manual"),
  ycBatch: text("yc_batch"),
  ycUrl: text("yc_url"),
  ycTeamSize: integer("yc_team_size"),
  ycStatus: text("yc_status"),
});

export const userBookmarks = pgTable("user_bookmarks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  toolId: varchar("tool_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  uniqueIndex("user_tool_unique").on(table.userId, table.toolId),
]);

export const newsletters = pgTable("newsletters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sentDate: date("sent_date").notNull(),
  subject: text("subject").notNull(),
  contentHtml: text("content_html"),
  recipientsCount: integer("recipients_count"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const pushSubscriptions = pgTable("push_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  endpoint: text("endpoint").notNull(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  uniqueIndex("push_sub_endpoint_unique").on(table.endpoint),
]);

export const pushNotificationLog = pgTable("push_notification_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  sentAt: timestamp("sent_at").defaultNow(),
});

export const feedDismissals = pgTable("feed_dismissals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  feedItemId: varchar("feed_item_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  uniqueIndex("user_feed_item_unique").on(table.userId, table.feedItemId),
]);

export const insertFeedDismissalSchema = createInsertSchema(feedDismissals).omit({
  id: true,
  createdAt: true,
});

export type FeedDismissal = typeof feedDismissals.$inferSelect;
export type InsertFeedDismissal = z.infer<typeof insertFeedDismissalSchema>;

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  updatedAt: true,
});

export const insertToolSchema = createInsertSchema(tools).omit({
  id: true,
  createdAt: true,
});

export const insertBookmarkSchema = createInsertSchema(userBookmarks).omit({
  id: true,
  createdAt: true,
});

export const insertNewsletterSchema = createInsertSchema(newsletters).omit({
  id: true,
  createdAt: true,
});

export const insertPushSubscriptionSchema = createInsertSchema(pushSubscriptions).omit({
  id: true,
  createdAt: true,
});

export type PushSubscription = typeof pushSubscriptions.$inferSelect;
export type InsertPushSubscription = z.infer<typeof insertPushSubscriptionSchema>;

export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type Tool = typeof tools.$inferSelect;
export type InsertTool = z.infer<typeof insertToolSchema>;
export type Bookmark = typeof userBookmarks.$inferSelect;
export type InsertBookmark = z.infer<typeof insertBookmarkSchema>;
export type Newsletter = typeof newsletters.$inferSelect;
export type InsertNewsletter = z.infer<typeof insertNewsletterSchema>;
