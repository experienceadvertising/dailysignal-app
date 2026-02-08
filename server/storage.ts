import {
  userProfiles, tools, userBookmarks, newsletters, feedDismissals,
  type UserProfile, type InsertUserProfile,
  type Tool, type InsertTool,
  type Bookmark, type InsertBookmark,
  type Newsletter, type InsertNewsletter,
} from "@shared/schema";
import { users } from "@shared/models/auth";
import { db } from "./db";
import { eq, and, ilike, inArray, sql, desc, asc, count } from "drizzle-orm";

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

  getBookmarkedToolIds(userId: string): Promise<string[]>;
  toggleBookmark(userId: string, toolId: string): Promise<boolean>;
  getBookmarkedTools(userId: string): Promise<Tool[]>;

  getDashboardStats(userId: string): Promise<{ bookmarked: number; daysActive: number; toolsExplored: number }>;

  getEmailableProfiles(frequency: "daily" | "weekly" | "all"): Promise<UserProfile[]>;
  markEmailSent(userId: string): Promise<void>;

  getDismissedFeedItemIds(userId: string): Promise<string[]>;
  dismissFeedItem(userId: string, feedItemId: string): Promise<void>;

  getNewsletters(): Promise<Newsletter[]>;
  createNewsletter(newsletter: InsertNewsletter): Promise<Newsletter>;

  getCategoryStats(): Promise<{ category: string; count: number }[]>;
  getToolsByCategory(category: string, limit?: number): Promise<Tool[]>;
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

    const scored = allTools.map((tool) => {
      let score = 0;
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

  async getBookmarkedToolIds(userId: string): Promise<string[]> {
    const bookmarks = await db
      .select({ toolId: userBookmarks.toolId })
      .from(userBookmarks)
      .where(eq(userBookmarks.userId, userId));
    return bookmarks.map((b) => b.toolId);
  }

  async toggleBookmark(userId: string, toolId: string): Promise<boolean> {
    const [existing] = await db
      .select()
      .from(userBookmarks)
      .where(and(eq(userBookmarks.userId, userId), eq(userBookmarks.toolId, toolId)));

    if (existing) {
      await db.delete(userBookmarks).where(eq(userBookmarks.id, existing.id));
      return false;
    }

    await db.insert(userBookmarks).values({ userId, toolId });
    return true;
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
}

export const storage = new DatabaseStorage();
