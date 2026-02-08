import {
  userProfiles, tools, userBookmarks, newsletters,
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
  }): Promise<{ tools: Tool[]; total: number }>;
  getToolBySlug(slug: string): Promise<Tool | null>;
  getSimilarTools(tool: Tool, limit?: number): Promise<Tool[]>;
  getRecommendedTools(userId: string): Promise<Tool[]>;
  createTool(tool: InsertTool): Promise<Tool>;
  getToolCount(): Promise<number>;

  getBookmarkedToolIds(userId: string): Promise<string[]>;
  toggleBookmark(userId: string, toolId: string): Promise<boolean>;
  getBookmarkedTools(userId: string): Promise<Tool[]>;

  getDashboardStats(userId: string): Promise<{ bookmarked: number; daysActive: number; toolsExplored: number }>;

  getNewsletters(): Promise<Newsletter[]>;
  createNewsletter(newsletter: InsertNewsletter): Promise<Newsletter>;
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

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const limit = params.limit || 12;
    const offset = params.offset || 0;

    const [totalResult] = await db
      .select({ count: count() })
      .from(tools)
      .where(whereClause);

    const toolsList = await db
      .select()
      .from(tools)
      .where(whereClause)
      .orderBy(desc(tools.featuredDate), asc(tools.name))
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

    const conditions: any[] = [];
    if (profile.industry) {
      conditions.push(sql`${profile.industry} = ANY(${tools.industries})`);
    }
    if (profile.aiExperienceLevel) {
      conditions.push(eq(tools.difficultyLevel, profile.aiExperienceLevel));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const result = await db.select().from(tools).where(whereClause).limit(6);

    if (result.length < 3) {
      return db.select().from(tools).limit(6);
    }
    return result;
  }

  async createTool(tool: InsertTool): Promise<Tool> {
    const [created] = await db.insert(tools).values(tool).returning();
    return created;
  }

  async getToolCount(): Promise<number> {
    const [result] = await db.select({ count: count() }).from(tools);
    return result.count;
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
}

export const storage = new DatabaseStorage();
