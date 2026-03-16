import {
  userProfiles, tools, userBookmarks, newsletters, feedDismissals, feedSaves, pushSubscriptions, pushNotificationLog,
  courses, lessons, quizzes, courseEnrollments, lessonProgress, quizAttempts, certificates, prompts, promptFavorites,
  type UserProfile, type InsertUserProfile,
  type Tool, type InsertTool,
  type Bookmark, type InsertBookmark,
  type Newsletter, type InsertNewsletter,
  type PushSubscription, type InsertPushSubscription,
  type Course, type InsertCourse,
  type Lesson, type InsertLesson,
  type Quiz, type InsertQuiz,
  type CourseEnrollment,
  type LessonProgress,
  type QuizAttempt,
  type Certificate,
  type Prompt, type InsertPrompt,
  type PromptFavorite,
} from "@shared/schema";
import { users, type User } from "@shared/models/auth";
import { db } from "./db";
import { eq, and, ilike, inArray, sql, desc, asc, count, gte } from "drizzle-orm";

export interface IStorage {
  getProfile(userId: string): Promise<UserProfile | null>;
  upsertProfile(userId: string, data: Partial<InsertUserProfile>): Promise<UserProfile>;

  getTools(params: {
    search?: string;
    category?: string[];
    pricing?: string[];
    difficulty?: string[];
    source?: string;
    featured?: boolean;
    limit?: number;
    offset?: number;
    sort?: string;
    batch?: string;
  }): Promise<{ tools: Tool[]; total: number }>;
  getToolBySlug(slug: string): Promise<Tool | null>;
  getSimilarTools(tool: Tool, limit?: number): Promise<Tool[]>;
  getRecommendedTools(userId: string): Promise<Tool[]>;
  getPersonalizedFeatured(userId: string): Promise<Tool[]>;
  createTool(tool: InsertTool): Promise<Tool>;
  getToolCount(): Promise<number>;
  getNewToolsThisWeek(): Promise<Tool[]>;
  getNewestYCTools(limit?: number): Promise<Tool[]>;

  getBookmarkedToolIds(userId: string): Promise<string[]>;
  toggleBookmark(userId: string, toolId: string): Promise<boolean>;
  getBookmarkedTools(userId: string): Promise<Tool[]>;

  getDashboardStats(userId: string): Promise<{ bookmarked: number; daysActive: number; toolsExplored: number }>;

  getEmailableProfiles(frequency: "daily" | "weekly" | "all"): Promise<UserProfile[]>;
  markEmailSent(userId: string): Promise<void>;

  getDismissedFeedItemIds(userId: string): Promise<string[]>;
  dismissFeedItem(userId: string, feedItemId: string): Promise<void>;
  getSavedFeedItemIds(userId: string): Promise<string[]>;
  saveFeedItem(userId: string, feedItemId: string): Promise<void>;
  unsaveFeedItem(userId: string, feedItemId: string): Promise<void>;

  getNewsletters(): Promise<Newsletter[]>;
  createNewsletter(newsletter: InsertNewsletter): Promise<Newsletter>;

  getCategoryStats(): Promise<{ category: string; count: number }[]>;
  getToolsByCategory(category: string, limit?: number): Promise<Tool[]>;

  savePushSubscription(userId: string, sub: InsertPushSubscription): Promise<PushSubscription>;
  removePushSubscription(endpoint: string): Promise<void>;
  getPushSubscriptions(userId: string): Promise<PushSubscription[]>;
  getAllPushSubscriptions(): Promise<PushSubscription[]>;
  logPushNotification(userId: string, title: string): Promise<void>;
  getPushCountThisWeek(userId: string): Promise<number>;
  getEligiblePushUserIds(maxPerWeek: number): Promise<string[]>;

  getCourses(): Promise<Course[]>;
  getCourseBySlug(slug: string): Promise<Course | null>;
  getCourseLessons(courseId: string): Promise<Lesson[]>;
  getLessonBySlug(courseId: string, lessonSlug: string): Promise<Lesson | null>;
  getQuizForLesson(lessonId: string): Promise<Quiz | null>;
  enrollInCourse(userId: string, courseId: string): Promise<CourseEnrollment>;
  getEnrollment(userId: string, courseId: string): Promise<CourseEnrollment | null>;
  getUserEnrollments(userId: string): Promise<CourseEnrollment[]>;
  markLessonComplete(userId: string, lessonId: string, courseId: string): Promise<LessonProgress>;
  getLessonProgressForCourse(userId: string, courseId: string): Promise<LessonProgress[]>;
  submitQuizAttempt(userId: string, quizId: string, courseId: string, score: number, passed: boolean, answers: any): Promise<QuizAttempt>;
  getQuizAttempts(userId: string, quizId: string): Promise<QuizAttempt[]>;
  completeCourse(userId: string, courseId: string, serialNumber: string): Promise<Certificate>;
  getCertificate(userId: string, courseId: string): Promise<Certificate | null>;
  getUserCertificates(userId: string): Promise<Certificate[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  updateLessonContent(lessonId: string, contentHtml: string): Promise<Lesson>;
  updateCourseDescription(courseId: string, description: string): Promise<Course>;
  getLessonBySlug(courseId: string, slug: string): Promise<Lesson | null>;

  getPrompts(params: { search?: string; category?: string; difficulty?: string; tool?: string; limit?: number; offset?: number }): Promise<{ prompts: Prompt[]; total: number }>;
  getPromptBySlug(slug: string): Promise<Prompt | null>;
  getPromptCategories(): Promise<{ category: string; count: number }[]>;
  createPrompt(prompt: InsertPrompt): Promise<Prompt>;
  togglePromptFavorite(userId: string, promptId: string): Promise<boolean>;
  getPromptFavoriteIds(userId: string): Promise<string[]>;
  getPromptCount(): Promise<number>;

  getAdminOverview(): Promise<{
    totalUsers: number;
    newUsersThisWeek: number;
    totalProfiles: number;
    completedOnboarding: number;
    totalBookmarks: number;
    totalTools: number;
    totalNewsletters: number;
    authProviderBreakdown: { provider: string; count: number }[];
  }>;
  getAdminUsers(params: { search?: string; limit?: number; offset?: number }): Promise<{ users: any[]; total: number }>;
  getAdminUserDetail(userId: string): Promise<any>;
  setUserAdmin(userId: string, isAdmin: boolean): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getProfile(userId: string): Promise<UserProfile | null> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile || null;
  }

  async upsertProfile(userId: string, data: Partial<InsertUserProfile>): Promise<UserProfile> {
    const existing = await this.getProfile(userId);
    if (existing) {
      const [updated] = await db
        .update(userProfiles)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(userProfiles.userId, userId))
        .returning();
      return updated;
    }
    const [created] = await db
      .insert(userProfiles)
      .values({ ...data, userId })
      .returning();
    return created;
  }

  async getTools(params: {
    search?: string;
    category?: string[];
    pricing?: string[];
    difficulty?: string[];
    source?: string;
    featured?: boolean;
    limit?: number;
    offset?: number;
    sort?: string;
    batch?: string;
  }): Promise<{ tools: Tool[]; total: number }> {
    const conditions: any[] = [];

    if (params.search) {
      conditions.push(
        sql`(${tools.name} ILIKE ${'%' + params.search + '%'} OR ${tools.descriptionShort} ILIKE ${'%' + params.search + '%'})`
      );
    }
    if (params.category?.length) {
      conditions.push(inArray(tools.category, params.category));
    }
    if (params.pricing?.length) {
      conditions.push(inArray(tools.pricingType, params.pricing));
    }
    if (params.difficulty?.length) {
      conditions.push(inArray(tools.difficultyLevel, params.difficulty));
    }
    if (params.source) {
      conditions.push(eq(tools.source, params.source));
    }
    if (params.batch) {
      conditions.push(eq(tools.ycBatch, params.batch));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const limit = params.limit || 12;
    const offset = params.offset || 0;

    let orderClause;
    switch (params.sort) {
      case "newest":
        orderClause = [desc(tools.createdAt), asc(tools.name)];
        break;
      case "name":
        orderClause = [asc(tools.name)];
        break;
      case "team_size":
        orderClause = [sql`${tools.ycTeamSize} DESC NULLS LAST`, asc(tools.name)];
        break;
      default:
        orderClause = [desc(tools.featuredDate), asc(tools.name)];
    }

    const [totalResult] = await db
      .select({ count: count() })
      .from(tools)
      .where(whereClause);

    const toolsList = await db
      .select()
      .from(tools)
      .where(whereClause)
      .orderBy(...orderClause)
      .limit(limit)
      .offset(offset);

    return { tools: toolsList, total: totalResult.count };
  }

  async getToolBySlug(slug: string): Promise<Tool | null> {
    const [tool] = await db.select().from(tools).where(eq(tools.slug, slug));
    return tool || null;
  }

  async getSimilarTools(tool: Tool, limit = 3): Promise<Tool[]> {
    return db
      .select()
      .from(tools)
      .where(and(eq(tools.category, tool.category), sql`${tools.id} != ${tool.id}`))
      .limit(limit);
  }

  async getRecommendedTools(userId: string): Promise<Tool[]> {
    const profile = await this.getProfile(userId);
    if (!profile) {
      return db.select().from(tools).limit(6);
    }

    const interestToCategory: Record<string, string[]> = {
      writing: ["Content"],
      coding: ["Development"],
      design: ["Design"],
      data: ["Analytics"],
      marketing: ["Marketing"],
      productivity: ["Productivity"],
      customer_support: ["Content", "Productivity"],
      research: ["Analytics", "Content"],
      video_audio: ["Content", "Design"],
      business_ops: ["Productivity", "Analytics"],
    };

    const goalToCategories: Record<string, string[]> = {
      job_effectiveness: ["Productivity", "Content"],
      business_growth: ["Marketing", "Analytics"],
      learn_ai: ["Development", "Content", "Design"],
      explore_career: ["Development", "Analytics", "Productivity"],
    };

    const targetCategories = new Set<string>();
    if (profile.interests) {
      for (const interest of profile.interests) {
        const cats = interestToCategory[interest];
        if (cats) cats.forEach((c) => targetCategories.add(c));
      }
    }
    if (profile.primaryGoal) {
      const cats = goalToCategories[profile.primaryGoal];
      if (cats) cats.forEach((c) => targetCategories.add(c));
    }

    const allTools = await db.select().from(tools);

    const userCurrentTools = new Set(
      (profile.currentTools || []).map((t) => t.toLowerCase())
    );

    const scored = allTools.map((tool) => {
      let score = 0;

      if (userCurrentTools.size > 0 && userCurrentTools.has(tool.name.toLowerCase())) {
        score = -100;
        return { tool, score };
      }

      if (targetCategories.size > 0 && targetCategories.has(tool.category)) {
        score += 3;
      }
      if (profile.industry && tool.industries?.includes(profile.industry)) {
        score += 2;
      }
      if (profile.aiExperienceLevel && tool.difficultyLevel === profile.aiExperienceLevel) {
        score += 1;
      }
      return { tool, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const results = scored.filter((s) => s.score > 0).slice(0, 6).map((s) => s.tool);
    if (results.length < 3) {
      return allTools.slice(0, 6);
    }
    return results;
  }

  async getPersonalizedFeatured(userId: string): Promise<Tool[]> {
    const profile = await this.getProfile(userId);
    if (!profile) {
      const featured = await db.select().from(tools).where(sql`${tools.featuredDate} IS NOT NULL`).limit(8);
      return featured.length > 0 ? featured : db.select().from(tools).limit(8);
    }

    const interestToCategory: Record<string, string[]> = {
      writing: ["Content"],
      coding: ["Development"],
      design: ["Design"],
      data: ["Analytics"],
      marketing: ["Marketing"],
      productivity: ["Productivity"],
      customer_support: ["Content", "Productivity"],
      research: ["Analytics", "Content"],
      video_audio: ["Content", "Design"],
      business_ops: ["Productivity", "Analytics"],
    };

    const targetCategories = new Set<string>();
    if (profile.interests) {
      for (const interest of profile.interests) {
        const cats = interestToCategory[interest];
        if (cats) cats.forEach((c) => targetCategories.add(c));
      }
    }

    if (targetCategories.size === 0) {
      const featured = await db.select().from(tools).where(sql`${tools.featuredDate} IS NOT NULL`).limit(8);
      return featured.length > 0 ? featured : db.select().from(tools).limit(8);
    }

    const catArray = Array.from(targetCategories);
    const result = await db
      .select()
      .from(tools)
      .where(inArray(tools.category, catArray))
      .limit(8);

    if (result.length < 4) {
      return db.select().from(tools).limit(8);
    }
    return result;
  }

  async createTool(tool: InsertTool): Promise<Tool> {
    const [created] = await db.insert(tools).values(tool).returning();
    return created;
  }

  async getToolCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(tools);
    return Number(result[0].count);
  }

  async getNewToolsThisWeek(): Promise<Tool[]> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return db.select().from(tools)
      .where(sql`${tools.createdAt} >= ${weekAgo}`)
      .orderBy(sql`${tools.createdAt} DESC`)
      .limit(20);
  }

  async getNewestYCTools(limit = 6): Promise<Tool[]> {
    return db.select().from(tools)
      .where(eq(tools.source, "yc"))
      .orderBy(sql`${tools.createdAt} DESC`)
      .limit(limit);
  }

  async getBookmarkedToolIds(userId: string): Promise<string[]> {
    const bookmarks = await db
      .select({ toolId: userBookmarks.toolId })
      .from(userBookmarks)
      .where(eq(userBookmarks.userId, userId));
    return bookmarks.map((b) => b.toolId);
  }

  async toggleBookmark(userId: string, toolId: string): Promise<boolean> {
    // Use a transaction to prevent race conditions
    return await db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(userBookmarks)
        .where(and(eq(userBookmarks.userId, userId), eq(userBookmarks.toolId, toolId)));

      if (existing) {
        await tx.delete(userBookmarks).where(eq(userBookmarks.id, existing.id));
        return false;
      }

      await tx.insert(userBookmarks).values({ userId, toolId }).onConflictDoNothing();
      return true;
    });
  }

  async getBookmarkedTools(userId: string): Promise<Tool[]> {
    const bookmarks = await db
      .select({ toolId: userBookmarks.toolId })
      .from(userBookmarks)
      .where(eq(userBookmarks.userId, userId));

    if (bookmarks.length === 0) return [];

    return db
      .select()
      .from(tools)
      .where(inArray(tools.id, bookmarks.map((b) => b.toolId)));
  }

  async getDashboardStats(userId: string): Promise<{ bookmarked: number; daysActive: number; toolsExplored: number }> {
    const [bookmarkCount] = await db
      .select({ count: count() })
      .from(userBookmarks)
      .where(eq(userBookmarks.userId, userId));

    const [user] = await db.select().from(users).where(eq(users.id, userId));
    const daysActive = user?.createdAt
      ? Math.max(1, Math.ceil((Date.now() - new Date(user.createdAt).getTime()) / (1000 * 60 * 60 * 24)))
      : 1;

    const [toolCount] = await db.select({ count: count() }).from(tools);

    return {
      bookmarked: bookmarkCount.count,
      daysActive,
      toolsExplored: toolCount.count,
    };
  }

  async getNewsletters(): Promise<Newsletter[]> {
    return db.select().from(newsletters).orderBy(desc(newsletters.sentDate));
  }

  async createNewsletter(newsletter: InsertNewsletter): Promise<Newsletter> {
    const [created] = await db.insert(newsletters).values(newsletter).returning();
    return created;
  }

  async getEmailableProfiles(frequency: "daily" | "weekly" | "all"): Promise<UserProfile[]> {
    const conditions = [
      eq(userProfiles.emailNotifications, "enabled"),
      eq(userProfiles.onboardingCompleted, "true"),
      sql`${userProfiles.contactEmail} IS NOT NULL`,
    ];

    if (frequency !== "all") {
      conditions.push(eq(userProfiles.emailFrequency, frequency));
    }

    return db.select().from(userProfiles).where(and(...conditions));
  }

  async markEmailSent(userId: string): Promise<void> {
    await db
      .update(userProfiles)
      .set({ lastEmailSentAt: new Date() })
      .where(eq(userProfiles.userId, userId));
  }

  async getDismissedFeedItemIds(userId: string): Promise<string[]> {
    const dismissed = await db
      .select({ feedItemId: feedDismissals.feedItemId })
      .from(feedDismissals)
      .where(eq(feedDismissals.userId, userId));
    return dismissed.map((d) => d.feedItemId);
  }

  async dismissFeedItem(userId: string, feedItemId: string): Promise<void> {
    await db
      .insert(feedDismissals)
      .values({ userId, feedItemId })
      .onConflictDoNothing();
  }

  async getSavedFeedItemIds(userId: string): Promise<string[]> {
    const saved = await db
      .select({ feedItemId: feedSaves.feedItemId })
      .from(feedSaves)
      .where(eq(feedSaves.userId, userId));
    return saved.map((s) => s.feedItemId);
  }

  async saveFeedItem(userId: string, feedItemId: string): Promise<void> {
    await db
      .insert(feedSaves)
      .values({ userId, feedItemId })
      .onConflictDoNothing();
  }

  async unsaveFeedItem(userId: string, feedItemId: string): Promise<void> {
    await db
      .delete(feedSaves)
      .where(and(eq(feedSaves.userId, userId), eq(feedSaves.feedItemId, feedItemId)));
  }

  async getCategoryStats(): Promise<{ category: string; count: number }[]> {
    const results = await db
      .select({ category: tools.category, count: count() })
      .from(tools)
      .groupBy(tools.category)
      .orderBy(desc(count()));
    return results.map((r) => ({ category: r.category, count: r.count }));
  }

  async getToolsByCategory(category: string, limit = 6): Promise<Tool[]> {
    return db
      .select()
      .from(tools)
      .where(eq(tools.category, category))
      .orderBy(desc(tools.featuredDate), asc(tools.name))
      .limit(limit);
  }

  async getAdminOverview() {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const [totalUsersResult] = await db.select({ count: count() }).from(users);
    const [newUsersResult] = await db.select({ count: count() }).from(users).where(gte(users.createdAt, weekAgo));
    const [totalProfilesResult] = await db.select({ count: count() }).from(userProfiles);
    const [completedOnboardingResult] = await db.select({ count: count() }).from(userProfiles).where(eq(userProfiles.onboardingCompleted, "true"));
    const [totalBookmarksResult] = await db.select({ count: count() }).from(userBookmarks);
    const [totalToolsResult] = await db.select({ count: count() }).from(tools);
    const [totalNewslettersResult] = await db.select({ count: count() }).from(newsletters);

    const authBreakdown = await db
      .select({ provider: users.authProvider, count: count() })
      .from(users)
      .groupBy(users.authProvider);

    return {
      totalUsers: totalUsersResult.count,
      newUsersThisWeek: newUsersResult.count,
      totalProfiles: totalProfilesResult.count,
      completedOnboarding: completedOnboardingResult.count,
      totalBookmarks: totalBookmarksResult.count,
      totalTools: totalToolsResult.count,
      totalNewsletters: totalNewslettersResult.count,
      authProviderBreakdown: authBreakdown.map((r) => ({ provider: r.provider || "unknown", count: r.count })),
    };
  }

  async getAdminUsers(params: { search?: string; limit?: number; offset?: number }) {
    const limit = params.limit || 25;
    const offset = params.offset || 0;

    const conditions: any[] = [];
    if (params.search) {
      conditions.push(
        sql`(${users.email} ILIKE ${"%" + params.search + "%"} OR ${users.firstName} ILIKE ${"%" + params.search + "%"} OR ${users.lastName} ILIKE ${"%" + params.search + "%"})`
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db.select({ count: count() }).from(users).where(whereClause);

    const userRows = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        authProvider: users.authProvider,
        isAdmin: users.isAdmin,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(whereClause)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);

    const userIds = userRows.map((u) => u.id);

    let profileMap = new Map<string, UserProfile>();
    let bookmarkCounts = new Map<string, number>();

    if (userIds.length > 0) {
      const profiles = await db.select().from(userProfiles).where(inArray(userProfiles.userId, userIds));
      profiles.forEach((p) => profileMap.set(p.userId, p));

      const bookmarks = await db
        .select({ userId: userBookmarks.userId, count: count() })
        .from(userBookmarks)
        .where(inArray(userBookmarks.userId, userIds))
        .groupBy(userBookmarks.userId);
      bookmarks.forEach((b) => bookmarkCounts.set(b.userId, b.count));
    }

    const enriched = userRows.map((u) => {
      const profile = profileMap.get(u.id);
      return {
        ...u,
        onboardingCompleted: profile?.onboardingCompleted === "true",
        primaryGoal: profile?.primaryGoal || null,
        industry: profile?.industry || null,
        aiExperienceLevel: profile?.aiExperienceLevel || null,
        interests: profile?.interests || [],
        emailFrequency: profile?.emailFrequency || null,
        emailNotifications: profile?.emailNotifications || null,
        contactEmail: profile?.contactEmail || null,
        bookmarkCount: bookmarkCounts.get(u.id) || 0,
      };
    });

    return { users: enriched, total: totalResult.count };
  }

  async getAdminUserDetail(userId: string) {
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        authProvider: users.authProvider,
        isAdmin: users.isAdmin,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, userId));

    if (!user) return null;

    const profile = await this.getProfile(userId);
    const bookmarks = await this.getBookmarkedTools(userId);
    const dismissed = await this.getDismissedFeedItemIds(userId);

    return {
      ...user,
      profile,
      bookmarks,
      dismissedCount: dismissed.length,
    };
  }

  async setUserAdmin(userId: string, isAdmin: boolean) {
    await db.update(users).set({ isAdmin }).where(eq(users.id, userId));
  }

  async savePushSubscription(userId: string, sub: InsertPushSubscription): Promise<PushSubscription> {
    const existing = await db.select().from(pushSubscriptions).where(eq(pushSubscriptions.endpoint, sub.endpoint));
    if (existing.length > 0) {
      const [updated] = await db
        .update(pushSubscriptions)
        .set({ userId, p256dh: sub.p256dh, auth: sub.auth })
        .where(eq(pushSubscriptions.endpoint, sub.endpoint))
        .returning();
      return updated;
    }
    const [created] = await db.insert(pushSubscriptions).values({ ...sub, userId }).returning();
    return created;
  }

  async removePushSubscription(endpoint: string): Promise<void> {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
  }

  async getPushSubscriptions(userId: string): Promise<PushSubscription[]> {
    return db.select().from(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
  }

  async getAllPushSubscriptions(): Promise<PushSubscription[]> {
    return db.select().from(pushSubscriptions);
  }

  async logPushNotification(userId: string, title: string): Promise<void> {
    await db.insert(pushNotificationLog).values({ userId, title });
  }

  async getPushCountThisWeek(userId: string): Promise<number> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const [result] = await db
      .select({ count: count() })
      .from(pushNotificationLog)
      .where(and(eq(pushNotificationLog.userId, userId), gte(pushNotificationLog.sentAt, weekAgo)));
    return result.count;
  }

  async getEligiblePushUserIds(maxPerWeek: number): Promise<string[]> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    // Get all users with push subscriptions and their notification count this week in a single query
    const allSubUsers = await db
      .select({ userId: pushSubscriptions.userId })
      .from(pushSubscriptions)
      .groupBy(pushSubscriptions.userId);

    const uniqueUserIds = allSubUsers.map((s) => s.userId);
    if (uniqueUserIds.length === 0) return [];

    const pushCounts = await db
      .select({ userId: pushNotificationLog.userId, count: count() })
      .from(pushNotificationLog)
      .where(and(
        inArray(pushNotificationLog.userId, uniqueUserIds),
        gte(pushNotificationLog.sentAt, weekAgo)
      ))
      .groupBy(pushNotificationLog.userId);

    const countMap = new Map(pushCounts.map((r) => [r.userId, r.count]));
    return uniqueUserIds.filter((uid) => (countMap.get(uid) || 0) < maxPerWeek);
  }

  async getCourses(): Promise<Course[]> {
    return db.select().from(courses).where(eq(courses.published, true)).orderBy(asc(courses.sortOrder));
  }

  async getCourseBySlug(slug: string): Promise<Course | null> {
    const [course] = await db.select().from(courses).where(eq(courses.slug, slug));
    return course || null;
  }

  async getCourseLessons(courseId: string): Promise<Lesson[]> {
    return db.select().from(lessons).where(eq(lessons.courseId, courseId)).orderBy(asc(lessons.sortOrder));
  }

  async getLessonBySlug(courseId: string, lessonSlug: string): Promise<Lesson | null> {
    const [lesson] = await db.select().from(lessons).where(and(eq(lessons.courseId, courseId), eq(lessons.slug, lessonSlug)));
    return lesson || null;
  }

  async getQuizForLesson(lessonId: string): Promise<Quiz | null> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.lessonId, lessonId));
    return quiz || null;
  }

  async enrollInCourse(userId: string, courseId: string): Promise<CourseEnrollment> {
    await db.insert(courseEnrollments).values({ userId, courseId }).onConflictDoNothing();
    const [enrollment] = await db.select().from(courseEnrollments).where(and(eq(courseEnrollments.userId, userId), eq(courseEnrollments.courseId, courseId)));
    return enrollment;
  }

  async getEnrollment(userId: string, courseId: string): Promise<CourseEnrollment | null> {
    const [enrollment] = await db.select().from(courseEnrollments).where(and(eq(courseEnrollments.userId, userId), eq(courseEnrollments.courseId, courseId)));
    return enrollment || null;
  }

  async getUserEnrollments(userId: string): Promise<CourseEnrollment[]> {
    return db.select().from(courseEnrollments).where(eq(courseEnrollments.userId, userId));
  }

  async markLessonComplete(userId: string, lessonId: string, courseId: string): Promise<LessonProgress> {
    await db.insert(lessonProgress).values({ userId, lessonId, courseId }).onConflictDoNothing();
    const [progress] = await db.select().from(lessonProgress).where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)));
    return progress;
  }

  async getLessonProgressForCourse(userId: string, courseId: string): Promise<LessonProgress[]> {
    return db.select().from(lessonProgress).where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.courseId, courseId)));
  }

  async submitQuizAttempt(userId: string, quizId: string, courseId: string, score: number, passed: boolean, answers: any): Promise<QuizAttempt> {
    const [attempt] = await db.insert(quizAttempts).values({ userId, quizId, courseId, score, passed, answers }).returning();
    return attempt;
  }

  async getQuizAttempts(userId: string, quizId: string): Promise<QuizAttempt[]> {
    return db.select().from(quizAttempts).where(and(eq(quizAttempts.userId, userId), eq(quizAttempts.quizId, quizId)));
  }

  async completeCourse(userId: string, courseId: string, serialNumber: string): Promise<Certificate> {
    const [cert] = await db.insert(certificates).values({ userId, courseId, serialNumber }).returning();
    await db.update(courseEnrollments).set({ status: "completed", completedAt: new Date() }).where(and(eq(courseEnrollments.userId, userId), eq(courseEnrollments.courseId, courseId)));
    return cert;
  }

  async getCertificate(userId: string, courseId: string): Promise<Certificate | null> {
    const [cert] = await db.select().from(certificates).where(and(eq(certificates.userId, userId), eq(certificates.courseId, courseId)));
    return cert || null;
  }

  async getUserCertificates(userId: string): Promise<Certificate[]> {
    return db.select().from(certificates).where(eq(certificates.userId, userId));
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [created] = await db.insert(courses).values(course).returning();
    return created;
  }

  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const [created] = await db.insert(lessons).values(lesson).returning();
    return created;
  }

  async createQuiz(quiz: InsertQuiz): Promise<Quiz> {
    const [created] = await db.insert(quizzes).values(quiz).returning();
    return created;
  }

  async updateLessonContent(lessonId: string, contentHtml: string): Promise<Lesson> {
    const [updated] = await db.update(lessons)
      .set({ contentHtml, contentUpdatedAt: new Date() })
      .where(eq(lessons.id, lessonId))
      .returning();
    return updated;
  }

  async updateCourseDescription(courseId: string, description: string): Promise<Course> {
    const [updated] = await db.update(courses)
      .set({ description, contentUpdatedAt: new Date() })
      .where(eq(courses.id, courseId))
      .returning();
    return updated;
  }

  async getLessonBySlug(courseId: string, slug: string): Promise<Lesson | null> {
    const [lesson] = await db.select().from(lessons)
      .where(and(eq(lessons.courseId, courseId), eq(lessons.slug, slug)));
    return lesson || null;
  }

  async getPrompts(params: { search?: string; category?: string; difficulty?: string; tool?: string; limit?: number; offset?: number }): Promise<{ prompts: Prompt[]; total: number }> {
    const conditions: any[] = [];

    if (params.search) {
      conditions.push(
        sql`(${prompts.title} ILIKE ${'%' + params.search + '%'} OR ${prompts.content} ILIKE ${'%' + params.search + '%'})`
      );
    }
    if (params.category) {
      conditions.push(eq(prompts.category, params.category));
    }
    if (params.difficulty) {
      conditions.push(eq(prompts.difficulty, params.difficulty));
    }
    if (params.tool) {
      conditions.push(eq(prompts.tool, params.tool));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const limit = params.limit || 12;
    const offset = params.offset || 0;

    const [totalResult] = await db.select({ count: count() }).from(prompts).where(whereClause);

    const promptsList = await db
      .select()
      .from(prompts)
      .where(whereClause)
      .orderBy(asc(prompts.sortOrder), asc(prompts.title))
      .limit(limit)
      .offset(offset);

    return { prompts: promptsList, total: totalResult.count };
  }

  async getPromptBySlug(slug: string): Promise<Prompt | null> {
    const [prompt] = await db.select().from(prompts).where(eq(prompts.slug, slug));
    return prompt || null;
  }

  async getPromptCategories(): Promise<{ category: string; count: number }[]> {
    const results = await db
      .select({ category: prompts.category, count: count() })
      .from(prompts)
      .groupBy(prompts.category)
      .orderBy(desc(count()));
    return results.map((r) => ({ category: r.category, count: r.count }));
  }

  async createPrompt(prompt: InsertPrompt): Promise<Prompt> {
    const [created] = await db.insert(prompts).values(prompt).returning();
    return created;
  }

  async togglePromptFavorite(userId: string, promptId: string): Promise<boolean> {
    const [existing] = await db
      .select()
      .from(promptFavorites)
      .where(and(eq(promptFavorites.userId, userId), eq(promptFavorites.promptId, promptId)));

    if (existing) {
      await db.delete(promptFavorites).where(eq(promptFavorites.id, existing.id));
      return false;
    }

    await db.insert(promptFavorites).values({ userId, promptId });
    return true;
  }

  async getPromptFavoriteIds(userId: string): Promise<string[]> {
    const favorites = await db
      .select({ promptId: promptFavorites.promptId })
      .from(promptFavorites)
      .where(eq(promptFavorites.userId, userId));
    return favorites.map((f) => f.promptId);
  }

  async getPromptCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(prompts);
    return Number(result[0].count);
  }
}

export const storage = new DatabaseStorage();
