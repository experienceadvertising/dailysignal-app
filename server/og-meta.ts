const SITE_URL = "https://dailysignal.app";

interface PageMeta {
  title: string;
  description: string;
  image?: string;
  type?: string;
  canonical: string;
}

const articleMeta: Record<string, PageMeta> = {
  "free-ai-courses-learn-artificial-intelligence-2026": {
    title: "Free AI Courses: Learn Artificial Intelligence from Beginner to Business Pro in 2026",
    description: "Discover 3 comprehensive, completely free AI courses covering fundamentals, prompt engineering, and business automation. Earn certificates, master tools like ChatGPT, Claude, and Gemini, and start applying AI to your career today.",
    image: "/images/og-free-ai-courses.png",
    type: "article",
    canonical: "/articles/free-ai-courses-learn-artificial-intelligence-2026",
  },
  "getting-started-with-ai-complete-beginners-guide": {
    title: "Getting Started with AI: A Complete Beginner's Guide",
    description: "New to artificial intelligence? This guide walks you through what AI is, how it works in plain language, and practical first steps to start using AI tools in your daily work.",
    type: "article",
    canonical: "/articles/getting-started-with-ai-complete-beginners-guide",
  },
  "prompt-engineering-guide-better-ai-results": {
    title: "Prompt Engineering: How to Get Dramatically Better Results from AI",
    description: "Learn the techniques that professionals use to get consistent, high-quality output from AI tools. Covers role prompting, few-shot examples, chain of thought, and advanced strategies.",
    type: "article",
    canonical: "/articles/prompt-engineering-guide-better-ai-results",
  },
  "ai-tools-for-business-growth-strategy": {
    title: "AI Tools for Business Growth: A Strategic Framework",
    description: "A strategic guide for business leaders and managers on selecting, implementing, and measuring the impact of AI tools across departments. Includes ROI frameworks and adoption strategies.",
    type: "article",
    canonical: "/articles/ai-tools-for-business-growth-strategy",
  },
  "ai-for-marketing-professionals-complete-guide": {
    title: "AI for Marketing Professionals: Tools, Prompts & Workflows",
    description: "A comprehensive guide to using AI across every marketing function — from content creation and SEO to ad optimization, email campaigns, and customer analytics.",
    type: "article",
    canonical: "/articles/ai-for-marketing-professionals-complete-guide",
  },
  "ai-for-software-developers-productivity-guide": {
    title: "AI for Software Developers: Boost Productivity by 30-55%",
    description: "How developers are using AI coding assistants, automated testing, and intelligent debugging tools to ship faster and write better code. Includes practical workflows and tool comparisons.",
    type: "article",
    canonical: "/articles/ai-for-software-developers-productivity-guide",
  },
  "building-ai-workflows-step-by-step": {
    title: "Building AI Workflows: From Single Tasks to End-to-End Automation",
    description: "Learn how to chain AI tools together into complete workflows that handle multi-step processes automatically. Practical examples for content pipelines, data analysis, and customer operations.",
    type: "article",
    canonical: "/articles/building-ai-workflows-step-by-step",
  },
};

const pageMeta: Record<string, PageMeta> = {
  "/prompts": {
    title: "50+ Ready-to-Use AI Prompt Templates | DailySignal.app",
    description: "Browse our curated library of 50+ expert-crafted AI prompt templates for writing, marketing, coding, business, and more. Copy any prompt with one click.",
    canonical: "/prompts",
  },
  "/learning": {
    title: "Free AI Courses with Certificates — Beginner to Advanced | DailySignal.app",
    description: "Take 3 comprehensive, free AI courses covering fundamentals, prompt engineering, and business automation. Earn certificates and master ChatGPT, Claude, and Gemini.",
    canonical: "/learning",
  },
  "/news": {
    title: "Breaking AI News — Latest from Top Tech Sources | DailySignal.app",
    description: "Stay updated with the latest AI news aggregated from Hacker News, TechCrunch, The Verge, WIRED, and Ars Technica. Real-time updates on AI breakthroughs and trends.",
    canonical: "/news",
  },
  "/articles": {
    title: "AI Learning Articles — Strategy, Prompts & Guides | DailySignal.app",
    description: "In-depth articles on AI strategy, prompt engineering, industry applications, and advanced techniques for every skill level.",
    canonical: "/articles",
  },
  "/tools": {
    title: "1,400+ AI Tools Directory — Find the Perfect AI Tool | DailySignal.app",
    description: "Browse and search 1,400+ curated AI tools synced daily from Y Combinator. Filter by category, sort by relevance, and find the perfect tool for your needs.",
    canonical: "/tools",
  },
  "/auth": {
    title: "Sign Up or Log In — DailySignal.app",
    description: "Create your free account to access AI courses with certificates, 50+ prompt templates, 1,400+ curated AI tools, personalized recommendations, and daily AI tips.",
    canonical: "/auth",
  },
  "/newsletters": {
    title: "AI Newsletter Archive — DailySignal.app",
    description: "Browse past editions of our personalized AI newsletter featuring curated tips, tool recommendations, and industry insights.",
    canonical: "/newsletters",
  },
};

function getMetaForUrl(url: string): PageMeta | null {
  const path = url.split("?")[0].split("#")[0];

  const articleMatch = path.match(/^\/articles\/(.+)$/);
  if (articleMatch) {
    const slug = articleMatch[1];
    return articleMeta[slug] || null;
  }

  return pageMeta[path] || null;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function injectOgMeta(html: string, url: string): string {
  const meta = getMetaForUrl(url);
  if (!meta) return html;

  const fullTitle = escapeHtml(meta.title);
  const fullDesc = escapeHtml(meta.description);
  const fullCanonical = `${SITE_URL}${meta.canonical}`;
  const fullImage = meta.image ? `${SITE_URL}${meta.image}` : `${SITE_URL}/og-image.png`;
  const ogType = meta.type || "website";

  let result = html;

  result = result.replace(
    /<title>[^<]*<\/title>/,
    `<title>${fullTitle}</title>`
  );

  result = result.replace(
    /<meta name="description" content="[^"]*" \/>/,
    `<meta name="description" content="${fullDesc}" />`
  );

  result = result.replace(
    /<meta property="og:title" content="[^"]*" \/>/,
    `<meta property="og:title" content="${fullTitle}" />`
  );

  result = result.replace(
    /<meta property="og:description" content="[^"]*" \/>/,
    `<meta property="og:description" content="${fullDesc}" />`
  );

  result = result.replace(
    /<meta property="og:image" content="[^"]*" \/>/,
    `<meta property="og:image" content="${fullImage}" />`
  );

  result = result.replace(
    /<meta property="og:url" content="[^"]*" \/>/,
    `<meta property="og:url" content="${fullCanonical}" />`
  );

  result = result.replace(
    /<meta property="og:type" content="[^"]*" \/>/,
    `<meta property="og:type" content="${ogType}" />`
  );

  result = result.replace(
    /<meta name="twitter:title" content="[^"]*" \/>/,
    `<meta name="twitter:title" content="${fullTitle}" />`
  );

  result = result.replace(
    /<meta name="twitter:description" content="[^"]*" \/>/,
    `<meta name="twitter:description" content="${fullDesc}" />`
  );

  result = result.replace(
    /<meta name="twitter:image" content="[^"]*" \/>/,
    `<meta name="twitter:image" content="${fullImage}" />`
  );

  result = result.replace(
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${fullCanonical}" />`
  );

  return result;
}
