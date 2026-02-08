import Parser from "rss-parser";
import { db } from "./db";
import { newsletters } from "@shared/schema";
import { eq } from "drizzle-orm";

const parser = new Parser();

interface HNItem {
  title: string;
  link: string;
  pubDate: string;
  comments?: string;
}

export async function fetchHNFeed(): Promise<{ items: HNItem[]; synced: number }> {
  const feed = await parser.parseURL("https://news.ycombinator.com/rss");

  const aiItems = (feed.items || []).filter(item => {
    const title = (item.title || "").toLowerCase();
    return title.includes("ai") ||
      title.includes("llm") ||
      title.includes("gpt") ||
      title.includes("machine learning") ||
      title.includes("neural") ||
      title.includes("openai") ||
      title.includes("anthropic") ||
      title.includes("transformer") ||
      title.includes("generative") ||
      title.includes("deep learning") ||
      title.includes("diffusion") ||
      title.includes("chatbot") ||
      title.includes("copilot") ||
      title.includes("agent");
  }).slice(0, 20);

  const items: HNItem[] = aiItems.map(item => ({
    title: item.title || "",
    link: item.link || "",
    pubDate: item.pubDate || new Date().toISOString(),
    comments: item.comments,
  }));

  let synced = 0;
  if (items.length >= 3) {
    const today = new Date().toISOString().split("T")[0];
    const subject = `AI & Tech Roundup from Hacker News - ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;

    const contentHtml = `<h2>Today's Top AI Stories from Hacker News</h2>
<p>Curated AI and tech stories trending on Hacker News right now.</p>
<ul>${items.slice(0, 10).map(item =>
      `<li><strong><a href="${item.link}">${item.title}</a></strong>${item.comments ? ` - <a href="${item.comments}">Discussion</a>` : ""}</li>`
    ).join("")}</ul>
<p><em>Source: <a href="https://news.ycombinator.com">Hacker News</a> RSS Feed</em></p>`;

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
      console.error("Failed to save HN newsletter:", error);
    }
  }

  return { items, synced };
}

export async function getHNFeedItems(): Promise<HNItem[]> {
  const feed = await parser.parseURL("https://news.ycombinator.com/rss");

  return (feed.items || []).filter(item => {
    const title = (item.title || "").toLowerCase();
    return title.includes("ai") ||
      title.includes("llm") ||
      title.includes("gpt") ||
      title.includes("machine learning") ||
      title.includes("neural") ||
      title.includes("openai") ||
      title.includes("anthropic") ||
      title.includes("transformer") ||
      title.includes("generative") ||
      title.includes("deep learning") ||
      title.includes("copilot") ||
      title.includes("agent");
  }).slice(0, 15).map(item => ({
    title: item.title || "",
    link: item.link || "",
    pubDate: item.pubDate || new Date().toISOString(),
    comments: item.comments,
  }));
}
