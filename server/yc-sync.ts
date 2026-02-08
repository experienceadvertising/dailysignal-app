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

const TAG_TO_CATEGORY: Record<string, string> = {
  "developer-tools": "Development",
  "devops": "Development",
  "open-source": "Development",
  "infrastructure": "Development",
  "generative-ai": "Content",
  "ai-assistant": "Productivity",
  "analytics": "Analytics",
  "marketing": "Marketing",
  "design-tools": "Design",
  "education": "Content",
  "productivity": "Productivity",
  "saas": "Productivity",
  "ai": "Productivity",
  "machine-learning": "Analytics",
  "natural-language-processing": "Content",
  "computer-vision": "Design",
  "data-science": "Analytics",
  "sales": "Marketing",
  "healthcare": "Analytics",
  "fintech": "Analytics",
  "security": "Development",
};

const INDUSTRY_MAP: Record<string, string[]> = {
  "B2B": ["Sales", "Marketing", "Product"],
  "Healthcare": ["Healthcare"],
  "Education": ["Education"],
  "Fintech": ["Finance"],
  "Consumer": ["Marketing", "Design"],
  "Developer Tools": ["Development"],
};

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
  return "Productivity";
}

function mapIndustries(industry: string, tags: string[]): string[] {
  const industries = new Set<string>();
  const mapped = INDUSTRY_MAP[industry];
  if (mapped) mapped.forEach(i => industries.add(i));

  for (const tag of tags) {
    const lower = tag.toLowerCase();
    if (lower.includes("developer") || lower.includes("devops") || lower.includes("open-source")) industries.add("Development");
    if (lower.includes("marketing") || lower.includes("sales")) industries.add("Marketing");
    if (lower.includes("healthcare") || lower.includes("health")) industries.add("Healthcare");
    if (lower.includes("education") || lower.includes("learning")) industries.add("Education");
    if (lower.includes("fintech") || lower.includes("finance")) industries.add("Finance");
    if (lower.includes("design")) industries.add("Design");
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

  if (features.length === 0) {
    features.push("AI-Powered");
    if (tags.length > 0) features.push(tags[0]);
  }

  return features.slice(0, 5);
}

export async function syncYCTools(): Promise<{ added: number; updated: number; total: number }> {
  const AI_TAG_ENDPOINTS = [
    "https://yc-oss.github.io/api/tags/ai-assistant.json",
    "https://yc-oss.github.io/api/tags/generative-ai.json",
  ];

  const allCompanies: YCCompany[] = [];
  const seenSlugs = new Set<string>();

  for (const endpoint of AI_TAG_ENDPOINTS) {
    try {
      const response = await fetch(endpoint);
      if (!response.ok) continue;
      const companies: YCCompany[] = await response.json();
      for (const company of companies) {
        if (!seenSlugs.has(company.slug) && company.status === "Active" && company.website) {
          seenSlugs.add(company.slug);
          allCompanies.push(company);
        }
      }
    } catch (error) {
      console.error(`Failed to fetch ${endpoint}:`, error);
    }
  }

  const recentCompanies = allCompanies
    .sort((a, b) => (b.team_size || 0) - (a.team_size || 0))
    .slice(0, 50);

  let added = 0;
  let updated = 0;

  for (const company of recentCompanies) {
    const slug = `yc-${company.slug}`;
    const category = mapCategory(company.tags || [], company.industry, company.subindustry || "");
    const industries = mapIndustries(company.industry, company.tags || []);
    const difficulty = mapDifficulty(company.tags || [], company.one_liner || "");
    const features = mapFeatures(company.tags || [], company.one_liner || "", company.long_description || "");

    const toolData = {
      name: company.name,
      slug,
      category,
      descriptionShort: company.one_liner || `${company.name} - YC ${company.batch}`,
      descriptionLong: company.long_description || company.one_liner || "",
      logoUrl: company.small_logo_thumb_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(company.name)}&size=200&background=f97316&color=fff&bold=true`,
      websiteUrl: company.website,
      pricingType: "freemium" as const,
      difficultyLevel: difficulty,
      industries,
      features,
      source: "yc",
      ycBatch: company.batch,
      ycUrl: company.url,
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

  return { added, updated, total: recentCompanies.length };
}
