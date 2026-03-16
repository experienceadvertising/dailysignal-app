import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, date, integer, jsonb, timestamp, uniqueIndex, boolean, index } from "drizzle-orm/pg-core";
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
  teamSize: text("team_size"),
  currentTools: text("current_tools").array(),
  biggestPainPoint: text("biggest_pain_point"),
  emailFrequency: text("email_frequency").default("daily"),
  emailNotifications: text("email_notifications").default("enabled"),
  pushNotifications: text("push_notifications").default("disabled"),
  onboardingCompleted: text("onboarding_completed").default("false"),
  lastEmailSentAt: timestamp("last_email_sent_at"),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  uniqueIndex("user_profiles_user_id_idx").on(table.userId),
]);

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
}, (table) => [
  index("push_log_user_id_idx").on(table.userId),
  index("push_log_sent_at_idx").on(table.sentAt),
]);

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

export const feedSaves = pgTable("feed_saves", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  feedItemId: varchar("feed_item_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  uniqueIndex("user_feed_save_unique").on(table.userId, table.feedItemId),
]);

export const insertFeedSaveSchema = createInsertSchema(feedSaves).omit({
  id: true,
  createdAt: true,
});

export type FeedSave = typeof feedSaves.$inferSelect;
export type InsertFeedSave = z.infer<typeof insertFeedSaveSchema>;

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

export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  level: text("level").notNull(),
  category: text("category").notNull(),
  estimatedMinutes: integer("estimated_minutes").notNull(),
  totalLessons: integer("total_lessons").notNull().default(0),
  tags: text("tags").array(),
  published: boolean("published").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  contentUpdatedAt: timestamp("content_updated_at").defaultNow(),
});

export const lessons = pgTable("lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull(),
  title: text("title").notNull(),
  slug: text("slug").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  contentHtml: text("content_html").notNull(),
  estimatedMinutes: integer("estimated_minutes").default(5),
  contentUpdatedAt: timestamp("content_updated_at").defaultNow(),
}, (table) => [
  index("lessons_course_id_idx").on(table.courseId),
  index("lessons_course_slug_idx").on(table.courseId, table.slug),
]);

export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  lessonId: varchar("lesson_id").notNull(),
  courseId: varchar("course_id").notNull(),
  title: text("title").notNull(),
  questions: jsonb("questions").notNull(),
  passingScore: integer("passing_score").default(70),
}, (table) => [
  index("quizzes_lesson_id_idx").on(table.lessonId),
  index("quizzes_course_id_idx").on(table.courseId),
]);

export const courseEnrollments = pgTable("course_enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  courseId: varchar("course_id").notNull(),
  status: text("status").default("active"),
  enrolledAt: timestamp("enrolled_at").defaultNow(),
  completedAt: timestamp("completed_at"),
}, (table) => [
  uniqueIndex("enrollment_unique").on(table.userId, table.courseId),
]);

export const lessonProgress = pgTable("lesson_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  lessonId: varchar("lesson_id").notNull(),
  courseId: varchar("course_id").notNull(),
  completedAt: timestamp("completed_at").defaultNow(),
}, (table) => [
  uniqueIndex("lesson_progress_unique").on(table.userId, table.lessonId),
]);

export const quizAttempts = pgTable("quiz_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  quizId: varchar("quiz_id").notNull(),
  courseId: varchar("course_id").notNull(),
  score: integer("score").notNull(),
  passed: boolean("passed").notNull(),
  answers: jsonb("answers"),
  completedAt: timestamp("completed_at").defaultNow(),
});

export const certificates = pgTable("certificates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  courseId: varchar("course_id").notNull(),
  serialNumber: text("serial_number").notNull().unique(),
  issuedAt: timestamp("issued_at").defaultNow(),
}, (table) => [
  uniqueIndex("certificate_user_course").on(table.userId, table.courseId),
]);

export const prompts = pgTable("prompts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(),
  subcategory: text("subcategory"),
  difficulty: text("difficulty").notNull(),
  tool: text("tool"),
  content: text("content").notNull(),
  description: text("description").notNull(),
  exampleOutput: text("example_output"),
  tags: text("tags").array(),
  useCases: text("use_cases").array(),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const promptFavorites = pgTable("prompt_favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  promptId: varchar("prompt_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  uniqueIndex("prompt_favorite_unique").on(table.userId, table.promptId),
]);

export const insertCourseSchema = createInsertSchema(courses).omit({ id: true, createdAt: true, contentUpdatedAt: true });
export const insertLessonSchema = createInsertSchema(lessons).omit({ id: true, contentUpdatedAt: true });
export const insertQuizSchema = createInsertSchema(quizzes).omit({ id: true });
export const insertCourseEnrollmentSchema = createInsertSchema(courseEnrollments).omit({ id: true, enrolledAt: true, completedAt: true });
export const insertLessonProgressSchema = createInsertSchema(lessonProgress).omit({ id: true, completedAt: true });
export const insertQuizAttemptSchema = createInsertSchema(quizAttempts).omit({ id: true, completedAt: true });
export const insertCertificateSchema = createInsertSchema(certificates).omit({ id: true, issuedAt: true });
export const insertPromptSchema = createInsertSchema(prompts).omit({ id: true, createdAt: true });
export const insertPromptFavoriteSchema = createInsertSchema(promptFavorites).omit({ id: true, createdAt: true });

export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Lesson = typeof lessons.$inferSelect;
export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type Quiz = typeof quizzes.$inferSelect;
export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type CourseEnrollment = typeof courseEnrollments.$inferSelect;
export type LessonProgress = typeof lessonProgress.$inferSelect;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type Certificate = typeof certificates.$inferSelect;
export type Prompt = typeof prompts.$inferSelect;
export type InsertPrompt = z.infer<typeof insertPromptSchema>;
export type PromptFavorite = typeof promptFavorites.$inferSelect;
