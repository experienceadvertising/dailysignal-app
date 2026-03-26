import type { Express, RequestHandler } from "express";
import type { Server } from "http";
import crypto from "crypto";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated as replitIsAuthenticated } from "./replit_integrations/auth";
import { z } from "zod";
import { syncYCTools } from "./yc-sync";
import { getSyncStatus, setSyncStatus } from "./scheduler";
import { fetchHNFeed, getAINewsFeed } from "./hn-rss";
import { refreshCourseContent, getCourseRefreshStatus } from "./course-refresh";
import { sendPersonalizedEmails, sendTestEmail, sendWelcomeEmail, sendInviteEmail, verifyUnsubscribeToken, sendNewUserNotification } from "./email-service";
import { feedItems } from "./feed-content";
import { interestToCategory as sharedInterestToCategory, goalToCategories as sharedGoalToCategories } from "@shared/constants";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { users, quizzes as quizzesTable } from "@shared/schema";
import { eq } from "drizzle-orm";


const profileSchema = z.object({
  contactEmail: z.string().email().max(255).nullable().optional(),
  primaryGoal: z.string().max(100).nullable().optional(),
  employmentStatus: z.string().max(100).nullable().optional(),
  industry: z.string().max(100).nullable().optional(),
  jobTitle: z.string().max(200).nullable().optional(),
  aiExperienceLevel: z.enum(["beginner", "intermediate", "advanced"]).nullable().optional(),
  interests: z.array(z.string().max(50)).max(20).nullable().optional(),
  teamSize: z.string().max(50).nullable().optional(),
  currentTools: z.array(z.string().max(100)).max(50).nullable().optional(),
  biggestPainPoint: z.string().max(500).nullable().optional(),
  emailFrequency: z.enum(["daily", "weekly", "important_only"]).optional().default("daily"),
  emailNotifications: z.enum(["enabled", "disabled"]).optional(),
  pushNotifications: z.enum(["enabled", "disabled"]).optional(),
  onboardingCompleted: z.enum(["true", "false"]).optional(),
});

const bookmarkSchema = z.object({
  toolId: z.string().min(1, "toolId is required"),
});

const registerSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(1, "Password is required"),
});

const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (user?.authType === "local") {
    if (req.isAuthenticated()) {
      return next();
    }
    return res.status(401).json({ message: "Unauthorized" });
  }

  return replitIsAuthenticated(req, res, next);
};

const isAdmin: RequestHandler = async (req: any, res, next) => {
  const userId = req.user?.claims?.sub;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user?.isAdmin) return res.status(403).json({ message: "Forbidden" });
  next();
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const SITE_URL = "https://dailysignal.app";

  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain").send(
      [
        "User-agent: *",
        "Allow: /",
        "",
        "# AI Crawlers",
        "User-agent: GPTBot",
        "Allow: /",
        "",
        "User-agent: ChatGPT-User",
        "Allow: /",
        "",
        "User-agent: Google-Extended",
        "Allow: /",
        "",
        "User-agent: Claude-Web",
        "Allow: /",
        "",
        "User-agent: PerplexityBot",
        "Allow: /",
        "",
        "User-agent: Applebot-Extended",
        "Allow: /",
        "",
        `Sitemap: ${SITE_URL}/sitemap.xml`,
        "",
      ].join("\n")
    );
  });

  app.get("/llms.txt", (_req, res) => {
    res.type("text/plain").send(
      [
        "# DailySignal.app",
        "",
        "> DailySignal.app is a free AI learning platform with 1,400+ curated AI tools, 7 free courses with certificates, 50+ prompt templates, and daily AI news — personalized to your industry and skill level.",
        "",
        "## Core Offerings",
        "",
        "- AI Tools Directory: 1,400+ curated tools synced daily from Y Combinator, filterable by category, pricing, and difficulty",
        "- Free AI Courses: 7 structured courses from beginner to advanced with quizzes and certificates",
        "- Prompt Templates: 50+ expert-crafted prompts for ChatGPT, Claude, and Gemini",
        "- AI News: Real-time aggregated news from top tech sources",
        "- Articles & Guides: In-depth tutorials on prompt engineering, AI strategy, and workflows",
        "- Personalized Dashboard: Daily tips and recommendations matched to your profile",
        "",
        "## Key Pages",
        "",
        `- Homepage: ${SITE_URL}/`,
        `- AI Tools Directory: ${SITE_URL}/tools`,
        `- Prompt Templates: ${SITE_URL}/prompts`,
        `- Free AI Courses: ${SITE_URL}/courses`,
        `- Learning Center: ${SITE_URL}/learning`,
        `- AI News: ${SITE_URL}/news`,
        `- Articles & Guides: ${SITE_URL}/articles`,
        `- About: ${SITE_URL}/about`,
        `- Contact: ${SITE_URL}/contact`,
        "",
        "## Articles",
        "",
        `- Free AI Courses 2026: ${SITE_URL}/articles/free-ai-courses-learn-artificial-intelligence-2026`,
        `- Getting Started with AI: ${SITE_URL}/articles/getting-started-with-ai-complete-beginners-guide`,
        `- Prompt Engineering Guide: ${SITE_URL}/articles/prompt-engineering-guide-better-ai-results`,
        `- AI Tools for Business Growth: ${SITE_URL}/articles/ai-tools-for-business-growth-strategy`,
        `- AI for Marketing Professionals: ${SITE_URL}/articles/ai-for-marketing-professionals-complete-guide`,
        `- AI for Software Developers: ${SITE_URL}/articles/ai-for-software-developers-productivity-guide`,
        `- Building AI Workflows: ${SITE_URL}/articles/building-ai-workflows-step-by-step`,
        "",
        "## Optional",
        "",
        `- Full details: ${SITE_URL}/llms-full.txt`,
        "",
      ].join("\n")
    );
  });

  app.get("/llms-full.txt", async (_req, res) => {
    let toolSection = "";
    try {
      const result = await storage.getTools({ limit: 100 });
      const toolLines = result.tools.map((t) => {
        const desc = t.descriptionShort ?? t.description ?? "";
        const shortDesc = desc.length > 120 ? desc.slice(0, 117) + "..." : desc;
        return `- ${t.name}: ${shortDesc} (${SITE_URL}/tools/${t.slug})`;
      });
      toolSection = toolLines.join("\n");
    } catch {
      toolSection = "Tool data temporarily unavailable.";
    }

    res.type("text/plain").send(
      [
        "# DailySignal.app — Full Reference",
        "",
        "> DailySignal.app is a free, all-in-one AI learning platform. It curates 1,400+ AI tools (synced daily from Y Combinator), offers 7 free courses with certificates, provides 50+ prompt templates, aggregates AI news from top tech sources, and delivers personalized daily tips matched to your industry, skill level, and goals.",
        "",
        "## Platform Overview",
        "",
        "DailySignal.app helps beginners, professionals, and business leaders adopt AI effectively. The platform is completely free — no credit card required. Users create a profile with their industry, experience level, and goals, then receive personalized AI tool recommendations, daily tips, and curated learning paths.",
        "",
        "## AI Tools Directory",
        "",
        "The tools directory contains 1,400+ AI tools sourced from Y Combinator's Launch YC database and updated daily. Each tool listing includes:",
        "- Name, description, and category",
        "- Pricing model (free, freemium, paid)",
        "- Difficulty level (beginner, intermediate, advanced)",
        "- Direct link to the tool",
        "- Related alternatives and similar tools",
        "",
        "### Featured Tools (Sample)",
        "",
        toolSection,
        "",
        "## Free AI Courses",
        "",
        "Seven structured courses with progressive lessons, quizzes, and certificates of completion:",
        "",
        "1. AI Fundamentals — Core concepts of artificial intelligence and machine learning",
        "2. Prompt Engineering Mastery — Techniques for getting better results from AI models",
        "3. AI-Powered Writing — Using AI for content creation, editing, and copywriting",
        "4. AI Image Generation — Creating images with DALL-E, Midjourney, and Stable Diffusion",
        "5. AI APIs & Integration — Building applications with AI APIs and SDKs",
        "6. AI for Business — Strategic frameworks for AI adoption and ROI measurement",
        "7. Advanced AI Automation — Building end-to-end AI workflows and pipelines",
        "",
        "## Prompt Templates",
        "",
        "50+ expert-crafted prompt templates organized by category:",
        "- Writing & Content Creation",
        "- Marketing & SEO",
        "- Software Development & Code",
        "- Business Strategy & Analysis",
        "- Data Analysis & Research",
        "- Creative & Design",
        "- Education & Learning",
        "",
        "Each template includes the full prompt text, recommended AI models, use-case descriptions, and one-click copy functionality.",
        "",
        "## Articles & Guides",
        "",
        "In-depth educational content covering:",
        "",
        "- Getting Started with AI: A Complete Beginner's Guide — What AI is, how it works, and practical first steps",
        "- Prompt Engineering: How to Get Dramatically Better Results from AI — Role prompting, few-shot examples, chain of thought",
        "- AI Tools for Business Growth: A Strategic Framework — ROI frameworks and adoption strategies",
        "- AI for Marketing Professionals — Content creation, SEO, ad optimization, email campaigns",
        "- AI for Software Developers — Coding assistants, automated testing, intelligent debugging",
        "- Building AI Workflows — Chaining AI tools for end-to-end automation",
        "- Free AI Courses 2026 — Overview of the best free AI learning resources",
        "",
        "## AI News",
        "",
        "Real-time AI news aggregated from Hacker News, TechCrunch, The Verge, WIRED, and Ars Technica. Updated continuously with the latest breakthroughs, product launches, and industry trends.",
        "",
        "## Personalization",
        "",
        "Users can set their profile with:",
        "- Industry (tech, healthcare, finance, marketing, education, etc.)",
        "- AI experience level (beginner, intermediate, advanced)",
        "- Primary goals (learn AI basics, improve productivity, grow business, etc.)",
        "- Current tools they use",
        "- Biggest pain points",
        "",
        "The platform uses this data to personalize tool recommendations, daily tips, course suggestions, and newsletter content.",
        "",
        "## Technical Details",
        "",
        `- Website: ${SITE_URL}`,
        `- Sitemap: ${SITE_URL}/sitemap.xml`,
        `- LLMs.txt: ${SITE_URL}/llms.txt`,
        "",
      ].join("\n")
    );
  });

  app.get("/sitemap.xml", async (_req, res) => {
    const staticPages = [
      { loc: "/", priority: "1.0", changefreq: "daily" },
      { loc: "/tools", priority: "0.9", changefreq: "daily" },
      { loc: "/prompts", priority: "0.8", changefreq: "weekly" },
      { loc: "/articles", priority: "0.8", changefreq: "weekly" },
      { loc: "/learning", priority: "0.8", changefreq: "weekly" },
      { loc: "/courses", priority: "0.8", changefreq: "weekly" },
      { loc: "/news", priority: "0.7", changefreq: "daily" },
      { loc: "/auth", priority: "0.5", changefreq: "monthly" },
      { loc: "/about", priority: "0.4", changefreq: "monthly" },
      { loc: "/contact", priority: "0.4", changefreq: "monthly" },
      { loc: "/privacy", priority: "0.3", changefreq: "yearly" },
    ];

    const toolCategories = [
      "ai-assistants", "writing", "marketing", "coding", "image-generation",
      "video", "audio", "productivity", "data-analysis", "education",
      "design", "business", "research", "healthcare", "finance",
      "customer-support", "hr", "legal", "sales", "social-media",
    ];

    const today = new Date().toISOString().split("T")[0];

    let urls = staticPages
      .map(
        (p) =>
          `  <url>\n    <loc>${SITE_URL}${p.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`
      )
      .join("\n");

    for (const cat of toolCategories) {
      urls += `\n  <url>\n    <loc>${SITE_URL}/tools/category/${cat}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`;
    }

    const articleSlugs = [
      "free-ai-courses-learn-artificial-intelligence-2026",
      "getting-started-with-ai-complete-beginners-guide",
      "prompt-engineering-guide-better-ai-results",
      "ai-tools-for-business-growth-strategy",
      "ai-for-marketing-professionals-complete-guide",
      "ai-for-software-developers-productivity-guide",
      "building-ai-workflows-step-by-step",
    ];
    for (const slug of articleSlugs) {
      urls += `\n  <url>\n    <loc>${SITE_URL}/articles/${slug}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`;
    }

    try {
      const result = await storage.getTools({ limit: 2000 });
      for (const tool of result.tools) {
        if (tool.slug) {
          urls += `\n  <url>\n    <loc>${SITE_URL}/tools/${tool.slug}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>`;
        }
      }
    } catch {}

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
    res.type("application/xml").send(xml);
  });

  await setupAuth(app);

  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const [user] = await db.select().from(users).where(eq(users.id, userId));
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const { passwordHash, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  registerAuthRoutes(app);

  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid data", errors: parsed.error.flatten().fieldErrors });
      }

      const { email, password, firstName, lastName } = parsed.data;

      const [existing] = await db.select().from(users).where(eq(users.email, email));
      if (existing) {
        return res.status(409).json({ message: "An account with this email already exists" });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const [newUser] = await db.insert(users).values({
        email,
        firstName,
        lastName: lastName || null,
        passwordHash,
        authProvider: "email",
      }).returning();

      const sessionUser = {
        claims: { sub: newUser.id, email: newUser.email, first_name: newUser.firstName, last_name: newUser.lastName },
        authType: "local",
      };

      req.login(sessionUser, (err) => {
        if (err) {
          console.error("Session error:", err);
          return res.status(500).json({ message: "Failed to create session" });
        }
        sendWelcomeEmail(email, firstName).catch((e) =>
          console.error("Welcome email error:", e)
        );
        sendNewUserNotification(email, firstName, "Email/Password").catch((e) =>
          console.error("Admin notification error:", e)
        );
        res.json({ id: newUser.id, email: newUser.email, firstName: newUser.firstName, lastName: newUser.lastName });
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid email or password" });
      }

      const { email, password } = parsed.data;

      const [user] = await db.select().from(users).where(eq(users.email, email));
      if (!user || !user.passwordHash) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const sessionUser = {
        claims: { sub: user.id, email: user.email, first_name: user.firstName, last_name: user.lastName },
        authType: "local",
      };

      req.login(sessionUser, (err) => {
        if (err) {
          console.error("Session error:", err);
          return res.status(500).json({ message: "Failed to create session" });
        }
        res.json({ id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName });
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout(() => {
      req.session.destroy(() => {
        res.json({ success: true });
      });
    });
  });

  app.post("/api/onboarding", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = profileSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid data", errors: parsed.error.flatten() });
      }
      const profile = await storage.upsertProfile(userId, {
        ...parsed.data,
        onboardingCompleted: "true",
      });
      res.json(profile);
    } catch (error) {
      console.error("Error saving onboarding:", error);
      res.status(500).json({ message: "Failed to save profile" });
    }
  });

  app.get("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getProfile(userId);
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.patch("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = profileSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid data", errors: parsed.error.flatten() });
      }
      const profile = await storage.upsertProfile(userId, parsed.data);
      res.json(profile);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.get("/api/tools", async (req, res) => {
    try {
      const {
        search,
        category,
        pricing,
        difficulty,
        source,
        featured,
        limit,
        page,
        sort,
        batch,
      } = req.query;

      const parsedLimit = Math.min(Math.max(limit ? parseInt(limit as string) || 12 : 12, 1), 100);
      const parsedPage = Math.max(page ? parseInt(page as string) || 1 : 1, 1);
      const offset = (parsedPage - 1) * parsedLimit;

      const result = await storage.getTools({
        search: search as string,
        category: category ? (category as string).split(",") : undefined,
        pricing: pricing ? (pricing as string).split(",") : undefined,
        difficulty: difficulty ? (difficulty as string).split(",") : undefined,
        source: source as string,
        featured: featured === "true",
        limit: parsedLimit,
        offset,
        sort: sort as string,
        batch: batch as string,
      });

      res.json(result);
    } catch (error) {
      console.error("Error fetching tools:", error);
      res.status(500).json({ message: "Failed to fetch tools" });
    }
  });

  app.get("/api/tools/recommended", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tools = await storage.getRecommendedTools(userId);
      res.json(tools);
    } catch (error) {
      console.error("Error fetching recommended tools:", error);
      res.status(500).json({ message: "Failed to fetch recommended tools" });
    }
  });

  app.get("/api/tools/personalized-featured", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tools = await storage.getPersonalizedFeatured(userId);
      res.json(tools);
    } catch (error) {
      console.error("Error fetching personalized featured:", error);
      res.status(500).json({ message: "Failed to fetch featured tools" });
    }
  });

  app.get("/api/tools/categories", async (_req, res) => {
    try {
      const stats = await storage.getCategoryStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching category stats:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get("/api/tools/category/:category", async (req, res) => {
    try {
      const category = req.params.category;
      const limit = Math.min(Math.max(req.query.limit ? parseInt(req.query.limit as string) || 6 : 6, 1), 100);
      const sampleTools = await storage.getToolsByCategory(category, limit);
      const stats = await storage.getCategoryStats();
      const categoryInfo = stats.find((s) => s.category.toLowerCase() === category.toLowerCase());
      if (!categoryInfo) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json({ category: categoryInfo.category, count: categoryInfo.count, tools: sampleTools });
    } catch (error) {
      console.error("Error fetching category:", error);
      res.status(500).json({ message: "Failed to fetch category" });
    }
  });

  app.get("/api/tools/new-this-week", async (_req, res) => {
    try {
      const newTools = await storage.getNewToolsThisWeek();
      res.json(newTools);
    } catch (error) {
      console.error("Error fetching new tools:", error);
      res.status(500).json({ message: "Failed to fetch new tools" });
    }
  });

  app.get("/api/tools/newest-yc", async (req, res) => {
    try {
      const limit = Math.min(Math.max(req.query.limit ? parseInt(req.query.limit as string) || 6 : 6, 1), 100);
      const tools = await storage.getNewestYCTools(limit);
      res.json(tools);
    } catch (error) {
      console.error("Error fetching newest YC tools:", error);
      res.status(500).json({ message: "Failed to fetch newest YC tools" });
    }
  });

  app.get("/api/tools/:slug/similar", async (req, res) => {
    try {
      const tool = await storage.getToolBySlug(req.params.slug);
      if (!tool) return res.status(404).json({ message: "Tool not found" });
      const similar = await storage.getSimilarTools(tool);
      res.json(similar);
    } catch (error) {
      console.error("Error fetching similar tools:", error);
      res.status(500).json({ message: "Failed to fetch similar tools" });
    }
  });

  app.get("/api/tools/:slug", async (req, res) => {
    try {
      const tool = await storage.getToolBySlug(req.params.slug);
      if (!tool) return res.status(404).json({ message: "Tool not found" });
      res.json(tool);
    } catch (error) {
      console.error("Error fetching tool:", error);
      res.status(500).json({ message: "Failed to fetch tool" });
    }
  });

  app.get("/api/bookmarks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ids = await storage.getBookmarkedToolIds(userId);
      res.json(ids);
    } catch (error) {
      console.error("Error fetching bookmarks:", error);
      res.status(500).json({ message: "Failed to fetch bookmarks" });
    }
  });

  app.get("/api/bookmarks/tools", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tools = await storage.getBookmarkedTools(userId);
      res.json(tools);
    } catch (error) {
      console.error("Error fetching bookmarked tools:", error);
      res.status(500).json({ message: "Failed to fetch bookmarked tools" });
    }
  });

  app.post("/api/bookmarks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = bookmarkSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "toolId is required" });
      }
      const isNowBookmarked = await storage.toggleBookmark(userId, parsed.data.toolId);
      res.json({ bookmarked: isNowBookmarked });
    } catch (error) {
      console.error("Error toggling bookmark:", error);
      res.status(500).json({ message: "Failed to toggle bookmark" });
    }
  });

  app.get("/api/dashboard/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/newsletters", async (_req, res) => {
    try {
      const newsletters = await storage.getNewsletters();
      res.json(newsletters);
    } catch (error) {
      console.error("Error fetching newsletters:", error);
      res.status(500).json({ message: "Failed to fetch newsletters" });
    }
  });

  app.post("/api/sync/yc", isAuthenticated, isAdmin, async (_req, res) => {
    const status = getSyncStatus();
    if (status.isSyncing) {
      return res.status(409).json({ message: "Sync already in progress" });
    }
    try {
      setSyncStatus({ isSyncing: true, error: null });
      const result = await syncYCTools();
      setSyncStatus({ lastSyncAt: new Date(), lastSyncResult: result, isSyncing: false });
      res.json(result);
    } catch (error) {
      setSyncStatus({ isSyncing: false, error: (error as Error).message });
      console.error("Error syncing YC tools:", error);
      res.status(500).json({ message: "Failed to sync YC tools" });
    }
  });

  app.get("/api/sync/status", async (_req, res) => {
    const toolCount = await storage.getToolCount();
    res.json({
      ...getSyncStatus(),
      toolCount,
    });
  });

  app.get("/api/hn-feed", async (req: any, res) => {
    try {
      let industry: string | undefined;
      if (req.user?.claims?.sub) {
        const profile = await storage.getProfile(req.user.claims.sub);
        industry = profile?.industry || undefined;
      }
      const items = await getAINewsFeed(industry);
      res.json(items);
    } catch (error) {
      console.error("Error fetching AI news feed:", error);
      res.status(500).json({ message: "Failed to fetch AI news feed" });
    }
  });

  app.get("/api/public/stats", async (_req, res) => {
    try {
      const overview = await storage.getAdminOverview();
      res.json({
        userCount: overview.totalUsers,
        toolCount: overview.totalTools,
      });
    } catch (error) {
      res.json({ userCount: 0, toolCount: 0 });
    }
  });

  app.post("/api/sync/course-refresh", isAuthenticated, isAdmin, async (_req: any, res) => {
    try {
      const result = await refreshCourseContent();
      res.json(result);
    } catch (error) {
      console.error("Error refreshing course content:", error);
      res.status(500).json({ message: "Failed to refresh course content" });
    }
  });

  app.get("/api/sync/course-refresh-status", async (_req, res) => {
    res.json(getCourseRefreshStatus());
  });

  app.post("/api/sync/hn-newsletter", isAuthenticated, isAdmin, async (_req, res) => {
    try {
      const result = await fetchHNFeed();
      res.json(result);
    } catch (error) {
      console.error("Error syncing HN newsletter:", error);
      res.status(500).json({ message: "Failed to sync HN newsletter" });
    }
  });

  app.get("/api/feed", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getProfile(userId);
      const dismissed = await storage.getDismissedFeedItemIds(userId);
      const savedIds = await storage.getSavedFeedItemIds(userId);

      const targetCategories = new Set<string>();
      if (profile?.interests) {
        for (const interest of profile.interests) {
          const cats = sharedInterestToCategory[interest];
          if (cats) cats.forEach((c) => targetCategories.add(c));
        }
      }
      if (profile?.primaryGoal) {
        const cats = sharedGoalToCategories[profile.primaryGoal];
        if (cats) cats.forEach((c) => targetCategories.add(c));
      }

      const painPointToInterests: Record<string, string[]> = {
        content_creation: ["writing", "design", "video_audio", "marketing"],
        data_entry: ["productivity", "data", "business_ops"],
        research: ["research", "data", "coding"],
        communication: ["writing", "customer_support", "productivity"],
        project_management: ["productivity", "business_ops"],
        customer_engagement: ["customer_support", "marketing", "business_ops"],
      };

      const painPointInterests = profile?.biggestPainPoint
        ? new Set(painPointToInterests[profile.biggestPainPoint] || [])
        : new Set<string>();

      const scored = feedItems
        .filter((item) => !dismissed.includes(item.id))
        .map((item) => {
          let score = 0;

          if (profile?.primaryGoal && item.goals.includes(profile.primaryGoal)) {
            score += 5;
          }

          if (profile?.interests) {
            for (const interest of profile.interests) {
              if (item.interests.includes(interest)) {
                score += 3;
              }
            }
          }

          if (profile?.industry && item.industries.includes(profile.industry)) {
            score += 4;
          }

          if (targetCategories.size > 0 && targetCategories.has(item.category)) {
            score += 2;
          }

          if (item.difficulty === "all") {
            score += 1;
          } else if (profile?.aiExperienceLevel && item.difficulty === profile.aiExperienceLevel) {
            score += 2;
          }

          if (item.industries.length === 0 && item.interests.length === 0) {
            score += 1;
          }

          if (painPointInterests.size > 0) {
            for (const interest of item.interests) {
              if (painPointInterests.has(interest)) {
                score += 2;
                break;
              }
            }
          }

          return { ...item, score };
        });

      const today = new Date();
      const daySeed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
      function seededHash(str: string, seed: number): number {
        let hash = seed;
        for (let i = 0; i < str.length; i++) {
          hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
        }
        return hash;
      }

      scored.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        const hashA = seededHash(a.id + userId, daySeed);
        const hashB = seededHash(b.id + userId, daySeed);
        return hashA - hashB;
      });

      const page = Math.max(parseInt(req.query.page as string) || 1, 1);
      const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 10, 1), 100);
      const offset = (page - 1) * limit;
      const paginated = scored.slice(offset, offset + limit);

      res.json({
        items: paginated,
        total: scored.length,
        page,
        hasMore: offset + limit < scored.length,
        savedIds,
      });
    } catch (error) {
      console.error("Error fetching feed:", error);
      res.status(500).json({ message: "Failed to fetch feed" });
    }
  });

  const feedItemSchema = z.object({
    feedItemId: z.string().min(1, "feedItemId is required"),
  });

  app.post("/api/feed/save", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = feedItemSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "feedItemId is required" });
      }
      await storage.saveFeedItem(userId, parsed.data.feedItemId);
      res.json({ saved: true });
    } catch (error) {
      console.error("Error saving feed item:", error);
      res.status(500).json({ message: "Failed to save feed item" });
    }
  });

  app.post("/api/feed/unsave", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = feedItemSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "feedItemId is required" });
      }
      await storage.unsaveFeedItem(userId, parsed.data.feedItemId);
      res.json({ saved: false });
    } catch (error) {
      console.error("Error unsaving feed item:", error);
      res.status(500).json({ message: "Failed to unsave feed item" });
    }
  });

  app.post("/api/feed/dismiss", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = feedItemSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "feedItemId is required", errors: parsed.error.flatten() });
      }
      await storage.dismissFeedItem(userId, parsed.data.feedItemId);
      res.json({ dismissed: true });
    } catch (error) {
      console.error("Error dismissing feed item:", error);
      res.status(500).json({ message: "Failed to dismiss feed item" });
    }
  });

  app.post("/api/emails/send-daily", isAuthenticated, async (_req: any, res) => {
    try {
      const result = await sendPersonalizedEmails("daily");
      res.json(result);
    } catch (error) {
      console.error("Error sending daily emails:", error);
      res.status(500).json({ message: "Failed to send daily emails" });
    }
  });

  app.post("/api/emails/send-weekly", isAuthenticated, async (_req: any, res) => {
    try {
      const result = await sendPersonalizedEmails("weekly");
      res.json(result);
    } catch (error) {
      console.error("Error sending weekly emails:", error);
      res.status(500).json({ message: "Failed to send weekly emails" });
    }
  });

  app.post("/api/emails/test", isAuthenticated, async (req: any, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email address required" });
      }
      const sent = await sendTestEmail(email);
      res.json({ sent, message: sent ? "Test email sent" : "Postmark not configured — email logged to console" });
    } catch (error) {
      console.error("Error sending test email:", error);
      res.status(500).json({ message: "Failed to send test email" });
    }
  });

  app.post("/api/emails/test-welcome", isAuthenticated, async (req: any, res) => {
    try {
      const { email, firstName } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email address required" });
      }
      const sent = await sendWelcomeEmail(email, firstName || "there");
      res.json({ sent, message: sent ? "Welcome email sent" : "Postmark not configured — email logged to console" });
    } catch (error) {
      console.error("Error sending welcome email:", error);
      res.status(500).json({ message: "Failed to send welcome email" });
    }
  });

  const contactSchema = z.object({
    name: z.string().min(1).max(200),
    email: z.string().email().max(255),
    message: z.string().min(1).max(5000),
  });

  app.post("/api/contact", async (req, res) => {
    try {
      const parsed = contactSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid data", errors: parsed.error.flatten().fieldErrors });
      }
      const { name, email, message } = parsed.data;
      const adminEmail = process.env.ADMIN_EMAIL || "info@dailysignal.app";
      try {
        const { sendContactEmail } = await import("./email-service");
        await sendContactEmail(name, email, message, adminEmail);
      } catch (emailErr) {
        console.log(`Contact form submission from ${name} <${email}>: ${message}`);
      }
      res.json({ success: true, message: "Message sent successfully" });
    } catch (error) {
      console.error("Contact form error:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.get("/api/unsubscribe", async (req, res) => {
    try {
      const uid = req.query.uid as string;
      const token = req.query.token as string;
      if (!uid || !token) {
        return res.status(400).json({ message: "Invalid unsubscribe link." });
      }
      try {
        if (!verifyUnsubscribeToken(uid, token)) {
          return res.status(403).json({ message: "Invalid or expired unsubscribe link." });
        }
      } catch {
        return res.status(403).json({ message: "Invalid or expired unsubscribe link." });
      }
      const profile = await storage.getProfile(uid);
      if (!profile) {
        return res.status(404).json({ message: "User not found." });
      }
      await storage.upsertProfile(uid, { emailNotifications: "disabled" });
      res.json({ message: "You have been unsubscribed from all DailySignal emails." });
    } catch (error) {
      console.error("Unsubscribe error:", error);
      res.status(500).json({ message: "Failed to unsubscribe" });
    }
  });

  const inviteSchema = z.object({
    friendName: z.string().min(1, "Friend's name is required"),
    friendEmail: z.string().email("Valid email required"),
  });

  const inviteRateMap = new Map<string, { count: number; resetAt: number }>();

  app.post("/api/invite", isAuthenticated, async (req: any, res) => {
    try {
      const parsed = inviteSchema.parse(req.body);
      const user = req.user as any;
      const userId = user.id || user.email || "unknown";

      const now = Date.now();
      const entry = inviteRateMap.get(userId);
      if (entry && now < entry.resetAt) {
        if (entry.count >= 10) {
          return res.status(429).json({ sent: false, message: "You've sent the maximum number of invites for today. Try again tomorrow!" });
        }
        entry.count++;
      } else {
        inviteRateMap.set(userId, { count: 1, resetAt: now + 24 * 60 * 60 * 1000 });
      }

      let senderName = "";
      const claimsFirst = user.claims?.first_name || "";
      const claimsLast = user.claims?.last_name || "";
      const userFirst = user.firstName || "";
      const userLast = user.lastName || "";
      if (claimsFirst || claimsLast) {
        senderName = [claimsFirst, claimsLast].filter(Boolean).join(" ");
      } else if (userFirst || userLast) {
        senderName = [userFirst, userLast].filter(Boolean).join(" ");
      }
      if (!senderName) {
        const profile = await storage.getProfile(userId);
        const email = profile?.contactEmail || user.email || "";
        senderName = email ? email.split("@")[0] : "A DailySignal member";
      }
      try {
        const sent = await sendInviteEmail(parsed.friendName, parsed.friendEmail, senderName);
        res.json({ sent, message: sent ? "Invitation sent!" : "Email service not configured" });
      } catch (emailError: any) {
        console.error("Postmark send error:", emailError?.message || emailError);
        const errorMsg = emailError?.message?.includes("InactiveRecipient")
          ? "This email address has been marked inactive. Please try a different email."
          : "Failed to deliver the invitation email. Please try again.";
        res.json({ sent: false, message: errorMsg });
      }
    } catch (error: any) {
      if (error?.name === "ZodError") {
        return res.status(400).json({ sent: false, message: error.errors?.[0]?.message || "Invalid input" });
      }
      console.error("Error sending invite:", error);
      res.status(500).json({ sent: false, message: "Failed to send invitation" });
    }
  });

  app.post("/api/push/subscribe", isAuthenticated, async (req: any, res) => {
    try {
      const { endpoint, keys } = req.body;
      if (!endpoint || !keys?.p256dh || !keys?.auth) {
        return res.status(400).json({ message: "Invalid push subscription data" });
      }
      const userId = req.user.claims.sub;
      await storage.savePushSubscription(userId, {
        userId,
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
      });
      res.json({ success: true });
    } catch (error) {
      console.error("Push subscribe error:", error);
      res.status(500).json({ message: "Failed to save push subscription" });
    }
  });

  app.post("/api/push/unsubscribe", isAuthenticated, async (req: any, res) => {
    try {
      const { endpoint } = req.body;
      if (!endpoint) return res.status(400).json({ message: "Endpoint required" });
      await storage.removePushSubscription(endpoint);
      res.json({ success: true });
    } catch (error) {
      console.error("Push unsubscribe error:", error);
      res.status(500).json({ message: "Failed to remove push subscription" });
    }
  });

  app.get("/api/push/vapid-key", (_req, res) => {
    res.json({ publicKey: process.env.VAPID_PUBLIC_KEY || "" });
  });

  app.post("/api/push/test", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { sendTestPush } = await import("./push-service");
      const result = await sendTestPush(userId);
      if (result.sent === 0 && result.failed === 0) {
        return res.status(400).json({ message: "No push subscriptions found. Enable push notifications in your profile first." });
      }
      res.json({ success: true, ...result });
    } catch (error) {
      console.error("Push test error:", error);
      res.status(500).json({ message: "Failed to send test push" });
    }
  });

  app.post("/api/push/send-all", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { title, body, url } = req.body;
      if (!title || !body) return res.status(400).json({ message: "Title and body required" });
      const { sendPushToAll } = await import("./push-service");
      const result = await sendPushToAll({ title, body, url: url || "/dashboard" });
      res.json({ success: true, ...result });
    } catch (error) {
      console.error("Push send-all error:", error);
      res.status(500).json({ message: "Failed to send push notifications" });
    }
  });

  app.post("/api/admin/bootstrap", isAuthenticated, async (req: any, res) => {
    try {
      const [existingAdmin] = await db.select().from(users).where(eq(users.isAdmin, true));
      if (existingAdmin) {
        return res.status(403).json({ message: "Admin already exists" });
      }
      const userId = req.user.claims.sub;
      await db.update(users).set({ isAdmin: true }).where(eq(users.id, userId));
      res.json({ success: true, message: "You are now an admin" });
    } catch (error) {
      console.error("Bootstrap error:", error);
      res.status(500).json({ message: "Failed to bootstrap admin" });
    }
  });

  app.get("/api/admin/overview", isAuthenticated, isAdmin, async (_req: any, res) => {
    try {
      const overview = await storage.getAdminOverview();
      res.json(overview);
    } catch (error) {
      console.error("Admin overview error:", error);
      res.status(500).json({ message: "Failed to fetch admin overview" });
    }
  });

  app.get("/api/admin/users", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const search = req.query.search as string | undefined;
      const page = Math.max(parseInt(req.query.page as string) || 1, 1);
      const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 25, 1), 100);
      const offset = (page - 1) * limit;
      const result = await storage.getAdminUsers({ search, limit, offset });
      res.json({ ...result, page, hasMore: offset + limit < result.total });
    } catch (error) {
      console.error("Admin users error:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/users/:userId", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const detail = await storage.getAdminUserDetail(req.params.userId);
      if (!detail) return res.status(404).json({ message: "User not found" });
      res.json(detail);
    } catch (error) {
      console.error("Admin user detail error:", error);
      res.status(500).json({ message: "Failed to fetch user detail" });
    }
  });

  app.patch("/api/admin/users/:userId/admin", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { isAdmin: makeAdmin } = req.body;
      if (typeof makeAdmin !== "boolean") return res.status(400).json({ message: "isAdmin must be a boolean" });
      await storage.setUserAdmin(req.params.userId, makeAdmin);
      res.json({ success: true });
    } catch (error) {
      console.error("Admin toggle error:", error);
      res.status(500).json({ message: "Failed to update admin status" });
    }
  });

  // ---- COURSES & LEARNING ----

  app.get("/api/courses", async (_req, res) => {
    try {
      const coursesList = await storage.getCourses();
      res.json(coursesList);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get("/api/courses/:slug", async (req, res) => {
    try {
      const course = await storage.getCourseBySlug(req.params.slug);
      if (!course) return res.status(404).json({ message: "Course not found" });
      const courseLessons = await storage.getCourseLessons(course.id);
      res.json({ ...course, lessons: courseLessons });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  app.get("/api/courses/:slug/lessons/:lessonSlug", isAuthenticated, async (req: any, res) => {
    try {
      const course = await storage.getCourseBySlug(req.params.slug);
      if (!course) return res.status(404).json({ message: "Course not found" });
      const lesson = await storage.getLessonBySlug(course.id, req.params.lessonSlug);
      if (!lesson) return res.status(404).json({ message: "Lesson not found" });
      const quiz = await storage.getQuizForLesson(lesson.id);
      res.json({ ...lesson, quiz: quiz || null });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch lesson" });
    }
  });

  app.post("/api/courses/:slug/enroll", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) return res.status(401).json({ message: "Not authenticated" });
      const course = await storage.getCourseBySlug(req.params.slug);
      if (!course) return res.status(404).json({ message: "Course not found" });
      const enrollment = await storage.enrollInCourse(userId, course.id);
      res.json(enrollment);
    } catch (error) {
      res.status(500).json({ message: "Failed to enroll" });
    }
  });

  app.get("/api/courses/:slug/progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) return res.status(401).json({ message: "Not authenticated" });
      const course = await storage.getCourseBySlug(req.params.slug);
      if (!course) return res.status(404).json({ message: "Course not found" });
      const enrollment = await storage.getEnrollment(userId, course.id);
      const progress = await storage.getLessonProgressForCourse(userId, course.id);
      const certificate = await storage.getCertificate(userId, course.id);
      const completedLessonIds = progress.map(p => p.lessonId);
      res.json({ enrollment, completedLessons: completedLessonIds, certificate });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  app.post("/api/lessons/:lessonId/complete", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) return res.status(401).json({ message: "Not authenticated" });
      const { courseId } = req.body;
      if (!courseId) return res.status(400).json({ message: "courseId required" });
      const lp = await storage.markLessonComplete(userId, req.params.lessonId, courseId);
      res.json(lp);
    } catch (error) {
      res.status(500).json({ message: "Failed to mark lesson complete" });
    }
  });

  app.post("/api/quizzes/:quizId/submit", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) return res.status(401).json({ message: "Not authenticated" });
      const { courseId, answers } = req.body;
      if (!courseId || !answers) return res.status(400).json({ message: "courseId and answers required" });
      const [quiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.id, req.params.quizId));
      if (!quiz) return res.status(404).json({ message: "Quiz not found" });
      const questions = quiz.questions as any[];
      let correct = 0;
      for (let i = 0; i < questions.length; i++) {
        if (answers[i] === questions[i].correctIndex) correct++;
      }
      const score = Math.round((correct / questions.length) * 100);
      const passed = score >= (quiz.passingScore || 70);
      const attempt = await storage.submitQuizAttempt(userId, req.params.quizId, courseId, score, passed, answers);
      res.json({ ...attempt, totalQuestions: questions.length, correctAnswers: correct });
    } catch (error) {
      res.status(500).json({ message: "Failed to submit quiz" });
    }
  });

  app.post("/api/courses/:slug/complete", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) return res.status(401).json({ message: "Not authenticated" });
      const course = await storage.getCourseBySlug(req.params.slug);
      if (!course) return res.status(404).json({ message: "Course not found" });
      const existing = await storage.getCertificate(userId, course.id);
      if (existing) return res.json(existing);
      const serialNumber = `DS-${crypto.randomUUID().split("-").slice(0, 2).join("").toUpperCase()}`;
      const certificate = await storage.completeCourse(userId, course.id, serialNumber);
      res.json(certificate);
    } catch (error) {
      res.status(500).json({ message: "Failed to complete course" });
    }
  });

  app.get("/api/certificates", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) return res.status(401).json({ message: "Not authenticated" });
      const certs = await storage.getUserCertificates(userId);
      res.json(certs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch certificates" });
    }
  });

  app.get("/api/enrollments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) return res.status(401).json({ message: "Not authenticated" });
      const enrollments = await storage.getUserEnrollments(userId);
      res.json(enrollments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  // ---- PROMPT LIBRARY ----

  app.get("/api/prompts", async (req, res) => {
    try {
      const { search, category, difficulty, tool, limit, offset } = req.query;
      const result = await storage.getPrompts({
        search: search as string,
        category: category as string,
        difficulty: difficulty as string,
        tool: tool as string,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      });
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch prompts" });
    }
  });

  app.get("/api/prompts/categories", async (_req, res) => {
    try {
      const categories = await storage.getPromptCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get("/api/prompts/:slug", async (req, res) => {
    try {
      const prompt = await storage.getPromptBySlug(req.params.slug);
      if (!prompt) return res.status(404).json({ message: "Prompt not found" });
      res.json(prompt);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch prompt" });
    }
  });

  app.post("/api/prompts/:promptId/favorite", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) return res.status(401).json({ message: "Not authenticated" });
      const favorited = await storage.togglePromptFavorite(userId, req.params.promptId);
      res.json({ favorited });
    } catch (error) {
      res.status(500).json({ message: "Failed to toggle favorite" });
    }
  });

  app.get("/api/prompt-favorites", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) return res.status(401).json({ message: "Not authenticated" });
      const ids = await storage.getPromptFavoriteIds(userId);
      res.json(ids);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  return httpServer;
}
