import { db } from "./db";
import { tools } from "@shared/schema";
import { eq } from "drizzle-orm";

interface YCCompany {
  id: number;
  name: string;
  slug: string;
  small_logo_thumb_url: string;
  website: string;
  all_locations: string;
  long_description: string;
  one_liner: string;
  team_size: number;
  industry: string;
  subindustry: string;
  tags: string[];
  batch: string;
  status: string;
  industries: string[];
  stage: string;
  url: string;
}

const MIN_BATCH_YEAR = 2023;

function isRecentBatch(batch: string): boolean {
  const match = batch?.match(/(\d{4})/);
  if (!match) return false;
  return parseInt(match[1], 10) >= MIN_BATCH_YEAR;
}

const TAG_TO_CATEGORY: Record<string, string> = {
  "developer-tools": "Development",
  "devops": "Development",
  "open-source": "Development",
  "infrastructure": "Development",
  "api": "Development",
  "generative-ai": "Content",
  "natural-language-processing": "Content",
  "ai-assistant": "Productivity",
  "productivity": "Productivity",
  "workflow-automation": "Productivity",
  "automation": "Productivity",
  "saas": "Productivity",
  "ai": "Productivity",
  "artificial-intelligence": "Productivity",
  "analytics": "Analytics",
  "data-science": "Analytics",
  "machine-learning": "Analytics",
  "marketing": "Marketing",
  "sales": "Marketing",
  "design-tools": "Design",
  "computer-vision": "Design",
  "education": "Content",
  "healthcare": "Analytics",
  "health-tech": "Analytics",
  "digital-health": "Analytics",
  "fintech": "Analytics",
  "finance": "Analytics",
  "security": "Development",
  "enterprise": "Productivity",
  "enterprise-software": "Productivity",
  "robotics": "Development",
  "hard-tech": "Development",
  "compliance": "Analytics",
  "hr-tech": "Productivity",
  "e-commerce": "Marketing",
};

const INDUSTRY_MAP: Record<string, string[]> = {
  "B2B": ["Sales", "Marketing", "Product"],
  "Healthcare": ["Healthcare"],
  "Education": ["Education"],
  "Fintech": ["Finance"],
  "Consumer": ["Marketing", "Design"],
  "Developer Tools": ["Development"],
  "Enterprise": ["Product"],
  "SaaS": ["Product"],
};

const AI_RELATED_TAGS = new Set([
  "artificial intelligence",
  "ai",
  "generative ai",
  "ai assistant",
  "machine learning",
  "natural language processing",
  "computer vision",
  "data science",
  "workflow automation",
  "automation",
]);

function isAIRelated(company: YCCompany): boolean {
  const tags = (company.tags || []).map(t => t.toLowerCase());
  for (const tag of tags) {
    if (AI_RELATED_TAGS.has(tag)) return true;
  }
  const text = `${company.one_liner || ""} ${company.long_description || ""}`.toLowerCase();
  const aiKeywords = ["ai ", "ai-", "artificial intelligence", "machine learning", "llm", "gpt", "language model",
    "generative", "neural", "deep learning", "nlp", "chatbot", "copilot", "automation platform",
    "intelligent", "ml ", "ml-", "computer vision", "speech recognition", "text-to-", "voice ai"];
  return aiKeywords.some(kw => text.includes(kw));
}

function mapCategory(tags: string[], industry: string, subindustry: string): string {
  for (const tag of tags) {
    const normalizedTag = tag.toLowerCase().replace(/\s+/g, "-");
    if (TAG_TO_CATEGORY[normalizedTag]) {
      return TAG_TO_CATEGORY[normalizedTag];
    }
  }
  if (subindustry.toLowerCase().includes("developer")) return "Development";
  if (subindustry.toLowerCase().includes("marketing")) return "Marketing";
  if (subindustry.toLowerCase().includes("analytics") || subindustry.toLowerCase().includes("data")) return "Analytics";
  if (subindustry.toLowerCase().includes("design")) return "Design";
  if (subindustry.toLowerCase().includes("health")) return "Analytics";
  if (subindustry.toLowerCase().includes("finance") || subindustry.toLowerCase().includes("fintech")) return "Analytics";
  return "Productivity";
}

function mapIndustries(industry: string, tags: string[]): string[] {
  const industries = new Set<string>();
  const mapped = INDUSTRY_MAP[industry];
  if (mapped) mapped.forEach(i => industries.add(i));

  for (const tag of tags) {
    const lower = tag.toLowerCase();
    if (lower.includes("developer") || lower.includes("devops") || lower.includes("open-source") || lower.includes("api")) industries.add("Development");
    if (lower.includes("marketing") || lower.includes("sales") || lower.includes("e-commerce")) industries.add("Marketing");
    if (lower.includes("healthcare") || lower.includes("health") || lower.includes("digital-health")) industries.add("Healthcare");
    if (lower.includes("education") || lower.includes("learning")) industries.add("Education");
    if (lower.includes("fintech") || lower.includes("finance")) industries.add("Finance");
    if (lower.includes("design")) industries.add("Design");
    if (lower.includes("hr") || lower.includes("recruiting")) industries.add("HR");
    if (lower.includes("security") || lower.includes("compliance")) industries.add("Security");
  }

  if (industries.size === 0) industries.add("Product");
  return Array.from(industries);
}

function mapDifficulty(tags: string[], oneLiner: string): string {
  const combined = [...tags, oneLiner].join(" ").toLowerCase();
  if (combined.includes("developer") || combined.includes("infrastructure") || combined.includes("api") || combined.includes("devops")) return "intermediate";
  if (combined.includes("enterprise") || combined.includes("machine learning") || combined.includes("data science")) return "advanced";
  return "beginner";
}

function mapFeatures(tags: string[], oneLiner: string, longDescription: string): string[] {
  const features: string[] = [];
  const text = `${oneLiner} ${longDescription}`.toLowerCase();

  if (text.includes("ai") || text.includes("artificial intelligence")) features.push("AI-Powered");
  if (text.includes("automat")) features.push("Automation");
  if (text.includes("api")) features.push("API Access");
  if (text.includes("analyt")) features.push("Analytics");
  if (text.includes("integrat")) features.push("Integrations");
  if (text.includes("collaborat") || text.includes("team")) features.push("Team Collaboration");
  if (text.includes("real-time") || text.includes("realtime")) features.push("Real-time Processing");
  if (text.includes("dashboard")) features.push("Dashboard");
  if (text.includes("report")) features.push("Reporting");
  if (text.includes("custom")) features.push("Customizable");
  if (text.includes("workflow")) features.push("Workflow");
  if (text.includes("chat") || text.includes("convers")) features.push("Chat Interface");
  if (text.includes("generat")) features.push("Content Generation");
  if (text.includes("search") || text.includes("retriev")) features.push("Search");
  if (text.includes("security") || text.includes("encrypt")) features.push("Security");

  if (features.length === 0) {
    features.push("AI-Powered");
    if (tags.length > 0) features.push(tags[0]);
  }

  return features.slice(0, 6);
}

function mapPricing(tags: string[], oneLiner: string): string {
  const text = `${(tags || []).join(" ")} ${oneLiner}`.toLowerCase();
  if (text.includes("open source") || text.includes("open-source") || text.includes("free")) return "free";
  if (text.includes("enterprise")) return "paid";
  return "freemium";
}

export async function syncYCTools(): Promise<{ added: number; updated: number; total: number }> {
  const TAG_ENDPOINTS = [
    "https://yc-oss.github.io/api/tags/ai-assistant.json",
    "https://yc-oss.github.io/api/tags/generative-ai.json",
    "https://yc-oss.github.io/api/tags/artificial-intelligence.json",
    "https://yc-oss.github.io/api/tags/ai.json",
    "https://yc-oss.github.io/api/tags/machine-learning.json",
    "https://yc-oss.github.io/api/tags/natural-language-processing.json",
    "https://yc-oss.github.io/api/tags/computer-vision.json",
    "https://yc-oss.github.io/api/tags/data-science.json",
    "https://yc-oss.github.io/api/tags/workflow-automation.json",
    "https://yc-oss.github.io/api/tags/automation.json",
  ];

  const allCompanies: YCCompany[] = [];
  const seenSlugs = new Set<string>();

  for (const endpoint of TAG_ENDPOINTS) {
    try {
      const response = await fetch(endpoint);
      if (!response.ok) continue;
      const companies: YCCompany[] = await response.json();
      for (const company of companies) {
        if (!seenSlugs.has(company.slug) && company.status === "Active" && company.website && isRecentBatch(company.batch)) {
          seenSlugs.add(company.slug);
          allCompanies.push(company);
        }
      }
    } catch (error) {
      console.error(`Failed to fetch ${endpoint}:`, error);
    }
  }

  try {
    const response = await fetch("https://yc-oss.github.io/api/companies/all.json");
    if (response.ok) {
      const allYCCompanies: YCCompany[] = await response.json();
      for (const company of allYCCompanies) {
        if (!seenSlugs.has(company.slug) && company.status === "Active" && company.website && isAIRelated(company) && isRecentBatch(company.batch)) {
          seenSlugs.add(company.slug);
          allCompanies.push(company);
        }
      }
    }
  } catch (error) {
    console.error("Failed to fetch all companies:", error);
  }

  console.log(`Found ${allCompanies.length} AI-related YC companies to sync`);

  let added = 0;
  let updated = 0;

  for (const company of allCompanies) {
    const slug = `yc-${company.slug}`;
    const category = mapCategory(company.tags || [], company.industry || "", company.subindustry || "");
    const industries = mapIndustries(company.industry || "", company.tags || []);
    const difficulty = mapDifficulty(company.tags || [], company.one_liner || "");
    const features = mapFeatures(company.tags || [], company.one_liner || "", company.long_description || "");
    const pricing = mapPricing(company.tags || [], company.one_liner || "");

    const toolData = {
      name: company.name,
      slug,
      category,
      descriptionShort: company.one_liner || `${company.name} - YC ${company.batch}`,
      descriptionLong: company.long_description || company.one_liner || "",
      logoUrl: company.small_logo_thumb_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(company.name)}&size=200&background=6366f1&color=fff&bold=true`,
      websiteUrl: company.website,
      pricingType: pricing as any,
      difficultyLevel: difficulty,
      industries,
      features,
      source: "yc",
      ycBatch: company.batch,
      ycUrl: company.url || `https://www.ycombinator.com/companies/${company.slug}`,
      ycTeamSize: company.team_size || null,
      ycStatus: company.status,
    };

    try {
      const existing = await db.select().from(tools).where(eq(tools.slug, slug));
      if (existing.length > 0) {
        await db.update(tools).set({
          ...toolData,
          featuredDate: existing[0].featuredDate,
        }).where(eq(tools.slug, slug));
        updated++;
      } else {
        await db.insert(tools).values({
          ...toolData,
          featuredDate: new Date().toISOString().split("T")[0],
        });
        added++;
      }
    } catch (error) {
      console.error(`Failed to sync ${company.name}:`, error);
    }
  }

  console.log(`YC Sync complete: ${added} added, ${updated} updated, ${allCompanies.length} total`);
  return { added, updated, total: allCompanies.length };
}
