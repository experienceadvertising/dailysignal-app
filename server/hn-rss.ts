import Parser from "rss-parser";
import { db } from "./db";
import { newsletters } from "@shared/schema";
import { eq } from "drizzle-orm";

const parser = new Parser();

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  comments?: string;
  industry?: string;
}

const AI_KEYWORDS = [
  "ai", "llm", "gpt", "chatgpt", "openai", "anthropic", "claude",
  "gemini", "mistral", "perplexity", "midjourney", "machine learning",
  "deep learning", "neural", "transformer", "generative", "diffusion",
  "chatbot", "copilot", "agent", "large language model", "foundation model",
  "stable diffusion", "dall-e", "sora", "devin", "cursor", "v0",
  "hugging face", "langchain", "rag", "retrieval augmented", "fine-tun",
  "reinforcement learning", "computer vision", "nlp", "natural language",
  "text-to-image", "text-to-video", "text-to-speech", "speech-to-text",
  "autonomous", "multimodal", "embedding", "vector database",
  "artificial intelligence", "meta ai", "google ai", "microsoft ai",
  "nvidia ai", "apple intelligence",
];

const GLOBAL_FEEDS: { url: string; source: string }[] = [
  { url: "https://news.ycombinator.com/rss", source: "Hacker News" },
  { url: "https://techcrunch.com/category/artificial-intelligence/feed/", source: "TechCrunch" },
  { url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", source: "The Verge" },
  { url: "https://feeds.arstechnica.com/arstechnica/technology-lab", source: "Ars Technica" },
  { url: "https://www.wired.com/feed/tag/ai/latest/rss", source: "WIRED" },
];

const INDUSTRY_FEEDS: Record<string, { url: string; source: string; keywords: string[] }[]> = {
  "Healthcare": [
    { url: "https://www.healthcareitnews.com/feed", source: "Healthcare IT News", keywords: ["ai", "machine learning", "automation", "predictive", "clinical", "diagnostic"] },
  ],
  "Marketing": [
    { url: "https://martech.org/feed/", source: "MarTech", keywords: ["ai", "automation", "personalization", "analytics", "machine learning", "generative"] },
  ],
  "Finance & Accounting": [
    { url: "https://www.finextra.com/rss/headlines.aspx", source: "Finextra", keywords: ["ai", "machine learning", "automation", "fintech", "predictive", "robo"] },
  ],
  "Education": [
    { url: "https://www.edsurge.com/feeds/articles", source: "EdSurge", keywords: ["ai", "machine learning", "personalized learning", "edtech", "automation", "generative"] },
  ],
  "Legal": [
    { url: "https://www.artificiallawyer.com/feed/", source: "Artificial Lawyer", keywords: ["ai", "legal tech", "automation", "contract", "nlp", "machine learning"] },
  ],
};

const INDUSTRY_ALIASES: Record<string, string> = {
  "Healthcare": "Healthcare",
  "Marketing": "Marketing",
  "Finance & Accounting": "Finance & Accounting",
  "Finance": "Finance & Accounting",
  "Education": "Education",
  "Legal": "Legal",
  "Sales": "Marketing",
  "Media & Content": "Marketing",
  "E-Commerce": "Marketing",
};

interface CachedFeed {
  items: NewsItem[];
  fetchedAt: number;
}

const feedCache = new Map<string, CachedFeed>();
const CACHE_TTL = 10 * 60 * 1000;

function matchesAI(title: string): boolean {
  const lower = title.toLowerCase();
  return AI_KEYWORDS.some(kw => {
    if (kw.length <= 3) {
      const regex = new RegExp(`\\b${kw}\\b`, "i");
      return regex.test(lower);
    }
    return lower.includes(kw);
  });
}

function matchesIndustryKeywords(title: string, keywords: string[]): boolean {
  const lower = title.toLowerCase();
  return keywords.some(kw => lower.includes(kw));
}

async function fetchRawFeed(url: string): Promise<Parser.Item[]> {
  try {
    const feed = await parser.parseURL(url);
    return feed.items || [];
  } catch (error) {
    console.error(`Failed to fetch feed ${url}:`, error instanceof Error ? error.message : error);
    return [];
  }
}

async function fetchGlobalNews(): Promise<NewsItem[]> {
  const results = await Promise.allSettled(
    GLOBAL_FEEDS.map(async (feed) => {
      const cacheKey = `global:${feed.url}`;
      const cached = feedCache.get(cacheKey);
      if (cached && Date.now() - cached.fetchedAt < CACHE_TTL) {
        return cached.items;
      }

      const items = await fetchRawFeed(feed.url);
      const isHN = feed.source === "Hacker News";

      const newsItems: NewsItem[] = items
        .filter(item => {
          if (!item.title) return false;
          return matchesAI(item.title);
        })
        .slice(0, 15)
        .map(item => ({
          title: item.title || "",
          link: item.link || "",
          pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
          source: feed.source,
          comments: isHN ? (item as any).comments : undefined,
        }));

      feedCache.set(cacheKey, { items: newsItems, fetchedAt: Date.now() });
      return newsItems;
    })
  );

  return results
    .filter((r): r is PromiseFulfilledResult<NewsItem[]> => r.status === "fulfilled")
    .flatMap(r => r.value);
}

async function fetchIndustryNews(industry: string): Promise<NewsItem[]> {
  const feeds = INDUSTRY_FEEDS[industry];
  if (!feeds || feeds.length === 0) return [];

  const results = await Promise.allSettled(
    feeds.map(async (feed) => {
      const cacheKey = `industry:${feed.url}`;
      const cached = feedCache.get(cacheKey);
      if (cached && Date.now() - cached.fetchedAt < CACHE_TTL) {
        return cached.items;
      }

      const items = await fetchRawFeed(feed.url);
      const newsItems: NewsItem[] = items
        .filter(item => item.title && matchesIndustryKeywords(item.title, feed.keywords))
        .slice(0, 8)
        .map(item => ({
          title: item.title || "",
          link: item.link || "",
          pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
          source: feed.source,
          industry,
        }));

      feedCache.set(cacheKey, { items: newsItems, fetchedAt: Date.now() });
      return newsItems;
    })
  );

  return results
    .filter((r): r is PromiseFulfilledResult<NewsItem[]> => r.status === "fulfilled")
    .flatMap(r => r.value);
}

function deduplicateAndRank(global: NewsItem[], industry: NewsItem[]): NewsItem[] {
  const seen = new Set<string>();
  const unique: NewsItem[] = [];

  const normalize = (title: string) => title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 60);

  for (const item of global) {
    const key = normalize(item.title);
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(item);
    }
  }

  const industryItems: NewsItem[] = [];
  for (const item of industry) {
    const key = normalize(item.title);
    if (!seen.has(key)) {
      seen.add(key);
      industryItems.push(item);
    }
  }

  const now = Date.now();
  unique.sort((a, b) => {
    const aTime = new Date(a.pubDate).getTime();
    const bTime = new Date(b.pubDate).getTime();
    const aAge = (now - aTime) / (1000 * 60 * 60);
    const bAge = (now - bTime) / (1000 * 60 * 60);
    return aAge - bAge;
  });

  const mixed: NewsItem[] = [];
  let globalIdx = 0;
  let industryIdx = 0;

  while (mixed.length < 15 && (globalIdx < unique.length || industryIdx < industryItems.length)) {
    if (globalIdx < unique.length) {
      mixed.push(unique[globalIdx++]);
    }
    if (mixed.length >= 15) break;

    if (globalIdx < unique.length) {
      mixed.push(unique[globalIdx++]);
    }
    if (mixed.length >= 15) break;

    if (industryIdx < industryItems.length) {
      mixed.push(industryItems[industryIdx++]);
    }
  }

  return mixed;
}

export async function getAINewsFeed(industry?: string): Promise<NewsItem[]> {
  const normalizedIndustry = industry ? (INDUSTRY_ALIASES[industry] || industry) : undefined;

  const [globalNews, industryNews] = await Promise.all([
    fetchGlobalNews(),
    normalizedIndustry && INDUSTRY_FEEDS[normalizedIndustry]
      ? fetchIndustryNews(normalizedIndustry)
      : Promise.resolve([]),
  ]);

  return deduplicateAndRank(globalNews, industryNews);
}

export async function getHNFeedItems(): Promise<NewsItem[]> {
  return getAINewsFeed();
}

export async function fetchHNFeed(): Promise<{ items: NewsItem[]; synced: number }> {
  const items = await getAINewsFeed();

  let synced = 0;
  if (items.length >= 3) {
    const today = new Date().toISOString().split("T")[0];
    const subject = `AI News Roundup - ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;

    const contentHtml = `<h2>Today's Top AI Stories</h2>
<p>Curated AI headlines from top tech sources.</p>
<ul>${items.slice(0, 10).map(item =>
      `<li><strong><a href="${escapeHtml(item.link)}">${escapeHtml(item.title)}</a></strong> <em>(${escapeHtml(item.source)})</em>${item.comments ? ` - <a href="${escapeHtml(item.comments)}">Discussion</a>` : ""}</li>`
    ).join("")}</ul>
<p><em>Sources: Hacker News, TechCrunch, The Verge, Ars Technica, WIRED</em></p>`;

    try {
      const existing = await db.select().from(newsletters)
        .where(eq(newsletters.sentDate, today));

      if (existing.length === 0) {
        await db.insert(newsletters).values({
          sentDate: today,
          subject,
          contentHtml,
          recipientsCount: 0,
        });
        synced = 1;
      }
    } catch (error) {
      console.error("Failed to save newsletter:", error);
    }
  }

  return { items, synced };
}
