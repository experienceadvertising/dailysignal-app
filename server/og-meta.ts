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
    title: "Free AI Courses 2026: Beginner to Advanced | DailySignal.app",
    description: "Discover 7 completely free AI courses covering fundamentals, prompt engineering, and business automation. Earn certificates and master ChatGPT, Claude, and Gemini today.",
    image: "/images/og-free-ai-courses.png",
    type: "article",
    canonical: "/articles/free-ai-courses-learn-artificial-intelligence-2026",
  },
  "getting-started-with-ai-complete-beginners-guide": {
    title: "Getting Started with AI: A Complete Beginner's Guide",
    description: "New to artificial intelligence? This guide walks you through what AI is, how it works in plain language, and practical first steps to start using AI tools in your daily work.",
    image: "/images/og-articles.png",
    type: "article",
    canonical: "/articles/getting-started-with-ai-complete-beginners-guide",
  },
  "prompt-engineering-guide-better-ai-results": {
    title: "Prompt Engineering: How to Get Dramatically Better Results from AI",
    description: "Learn the techniques that professionals use to get consistent, high-quality output from AI tools. Covers role prompting, few-shot examples, chain of thought, and advanced strategies.",
    image: "/images/og-prompts.png",
    type: "article",
    canonical: "/articles/prompt-engineering-guide-better-ai-results",
  },
  "ai-tools-for-business-growth-strategy": {
    title: "AI Tools for Business Growth: A Strategic Framework",
    description: "A strategic guide for business leaders and managers on selecting, implementing, and measuring the impact of AI tools across departments. Includes ROI frameworks and adoption strategies.",
    image: "/images/og-tools.png",
    type: "article",
    canonical: "/articles/ai-tools-for-business-growth-strategy",
  },
  "ai-for-marketing-professionals-complete-guide": {
    title: "AI for Marketing Professionals: Tools, Prompts & Workflows",
    description: "A comprehensive guide to using AI across every marketing function — from content creation and SEO to ad optimization, email campaigns, and customer analytics.",
    image: "/images/og-articles.png",
    type: "article",
    canonical: "/articles/ai-for-marketing-professionals-complete-guide",
  },
  "ai-for-software-developers-productivity-guide": {
    title: "AI for Software Developers: Boost Productivity by 30-55%",
    description: "How developers are using AI coding assistants, automated testing, and intelligent debugging tools to ship faster and write better code. Includes practical workflows and tool comparisons.",
    image: "/images/og-articles.png",
    type: "article",
    canonical: "/articles/ai-for-software-developers-productivity-guide",
  },
  "building-ai-workflows-step-by-step": {
    title: "Building AI Workflows: From Single Tasks to End-to-End Automation",
    description: "Learn how to chain AI tools together into complete workflows that handle multi-step processes automatically. Practical examples for content pipelines, data analysis, and customer operations.",
    image: "/images/og-articles.png",
    type: "article",
    canonical: "/articles/building-ai-workflows-step-by-step",
  },
};

const pageMeta: Record<string, PageMeta> = {
  "/": {
    title: "AI Tips, Tools & Strategies | DailySignal.app",
    description: "Free AI courses, 50+ expert prompts, 1,482+ curated tools, and daily AI news — all personalized to your industry and skill level. Start free today.",
    image: "/images/og-home.png",
    canonical: "/",
  },
  "/prompts": {
    title: "50+ Free AI Prompt Templates | DailySignal.app",
    description: "Browse 50+ expert-crafted AI prompt templates for writing, marketing, coding, business, and more. Copy any prompt instantly and get better results from ChatGPT, Claude, and Gemini.",
    image: "/images/og-prompts.png",
    canonical: "/prompts",
  },
  "/learning": {
    title: "Free AI Courses & Certificates | DailySignal.app",
    description: "Earn free certificates with 7 AI courses from beginner to advanced. Master prompt engineering, automation, and AI APIs using ChatGPT, Claude, and Gemini. No credit card required.",
    image: "/images/og-learning.png",
    canonical: "/learning",
  },
  "/news": {
    title: "Breaking AI News | DailySignal.app",
    description: "Stay ahead with the latest AI news aggregated from Hacker News, TechCrunch, The Verge, WIRED, and Ars Technica. Real-time updates on breakthroughs and trends.",
    image: "/images/og-news.png",
    canonical: "/news",
  },
  "/articles": {
    title: "AI Learning Articles & Guides | DailySignal.app",
    description: "In-depth articles on AI strategy, prompt engineering, industry applications, and advanced techniques. Practical guides for beginners to business leaders.",
    image: "/images/og-articles.png",
    canonical: "/articles",
  },
  "/tools": {
    title: "1,482+ AI Tools Directory | DailySignal.app",
    description: "Browse and search 1,482+ curated AI tools synced daily from Y Combinator. Filter by category, pricing, and difficulty to find the perfect tool for your workflow.",
    image: "/images/og-tools.png",
    canonical: "/tools",
  },
  "/auth": {
    title: "Sign Up Free — DailySignal.app",
    description: "Create your free account to access 7 AI courses with certificates, 50+ prompt templates, 1,482+ curated tools, personalized recommendations, and daily AI tips.",
    image: "/images/og-auth.png",
    canonical: "/auth",
  },
  "/newsletters": {
    title: "AI Newsletter Archive | DailySignal.app",
    description: "Browse past editions of our personalized AI newsletter featuring curated tips, tool recommendations, and industry insights matched to your skill level and goals.",
    image: "/images/og-news.png",
    canonical: "/newsletters",
  },
  "/dashboard": {
    title: "Your AI Dashboard | DailySignal.app",
    description: "Your personalized AI dashboard with daily tips, tool recommendations, and curated strategies matched to your industry, skill level, and professional goals.",
    image: "/images/og-dashboard.png",
    canonical: "/dashboard",
  },
  "/profile": {
    title: "Your Profile | DailySignal.app",
    description: "Manage your DailySignal.app profile, email notification preferences, bookmarked AI tools, and personalization settings to keep your recommendations sharp.",
    image: "/images/og-profile.png",
    canonical: "/profile",
  },
  "/onboarding": {
    title: "Set Up Your Profile | DailySignal.app",
    description: "Personalize your DailySignal.app experience. Tell us about your industry, goals, and AI experience level to receive tailored tool recommendations and daily tips.",
    image: "/images/og-home.png",
    canonical: "/onboarding",
  },
  "/admin": {
    title: "Admin Panel | DailySignal.app",
    description: "Manage users, monitor platform activity, review analytics, and send notifications across the DailySignal.app platform.",
    image: "/images/og-home.png",
    canonical: "/admin",
  },
  "/unsubscribe": {
    title: "Unsubscribe | DailySignal.app",
    description: "Manage your DailySignal.app email subscription preferences. You can pause, reduce, or fully unsubscribe from our AI tips and daily digest emails.",
    image: "/images/og-home.png",
    canonical: "/unsubscribe",
  },
  "/about": {
    title: "About | DailySignal.app",
    description: "Learn about DailySignal.app — your all-in-one AI learning platform with 1,482+ tools, 7 free courses with certificates, 50+ prompt templates, and daily AI news.",
    image: "/images/og-home.png",
    canonical: "/about",
  },
  "/contact": {
    title: "Contact | DailySignal.app",
    description: "Get in touch with the DailySignal.app team. We welcome questions, feedback, and partnership inquiries and typically respond within one business day.",
    image: "/images/og-home.png",
    canonical: "/contact",
  },
  "/privacy": {
    title: "Privacy Policy | DailySignal.app",
    description: "Read the DailySignal.app privacy policy to understand how we collect, use, and protect your personal information. Updated to reflect current data practices.",
    image: "/images/og-home.png",
    canonical: "/privacy",
  },
  "/courses": {
    title: "Free AI Courses & Certificates | DailySignal.app",
    description: "Master AI with 7 free courses covering fundamentals, prompt engineering, writing, image generation, APIs, and business automation. Earn certificates after completing each course.",
    image: "/images/og-free-ai-courses.png",
    canonical: "/courses",
  },
};

function formatSlugAsTitle(slug: string): string {
  return slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function getMetaForUrl(url: string): PageMeta | null {
  const path = url.split("?")[0].split("#")[0];

  const articleMatch = path.match(/^\/articles\/(.+)$/);
  if (articleMatch) {
    const slug = articleMatch[1];
    return articleMeta[slug] || {
      title: `${formatSlugAsTitle(slug)} | DailySignal.app`,
      description: "In-depth AI article covering strategy, tools, and techniques for every skill level.",
      image: "/images/og-articles.png",
      type: "article",
      canonical: `/articles/${slug}`,
    };
  }

  const toolDetailMatch = path.match(/^\/tools\/category\/(.+)$/);
  if (toolDetailMatch) {
    const category = formatSlugAsTitle(toolDetailMatch[1]);
    return {
      title: `Best ${category} AI Tools — Compare & Review | DailySignal.app`,
      description: `Discover the best ${category.toLowerCase()} AI tools. Compare features, pricing, and reviews to find the perfect tool for your workflow.`,
      image: "/images/og-category.png",
      canonical: path,
    };
  }

  const toolSlugMatch = path.match(/^\/tools\/([^/]+)$/);
  if (toolSlugMatch) {
    const name = formatSlugAsTitle(toolSlugMatch[1]);
    return {
      title: `${name} — AI Tool Details & Review | DailySignal.app`,
      description: `Learn about ${name}: features, pricing, difficulty level, and how it compares to similar AI tools. Read reviews and find alternatives.`,
      image: "/images/og-tools.png",
      canonical: path,
    };
  }

  const promptDetailMatch = path.match(/^\/prompts\/(.+)$/);
  if (promptDetailMatch) {
    const name = formatSlugAsTitle(promptDetailMatch[1]);
    return {
      title: `${name} — AI Prompt Template | DailySignal.app`,
      description: `Use this expert-crafted AI prompt template for ${name.toLowerCase()}. Copy with one click and get better results from ChatGPT, Claude, and Gemini.`,
      image: "/images/og-prompts.png",
      canonical: path,
    };
  }

  const learningMatch = path.match(/^\/learning\/(.+)$/);
  if (learningMatch) {
    const courseName = formatSlugAsTitle(learningMatch[1].split("/")[0]);
    return {
      title: `${courseName} — Free AI Course | DailySignal.app`,
      description: `Take the ${courseName} course for free. Structured lessons, quizzes, and a certificate of completion.`,
      image: "/images/og-learning.png",
      canonical: path,
    };
  }

  return pageMeta[path] || null;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function injectOgMeta(html: string, url: string, extraMeta?: { title?: string; description?: string }): string {
  const meta = getMetaForUrl(url);
  if (!meta) return html;

  if (extraMeta?.title) meta.title = extraMeta.title;
  if (extraMeta?.description) meta.description = extraMeta.description;

  const fullTitle = escapeHtml(meta.title);
  const fullDesc = escapeHtml(meta.description);
  const fullCanonical = `${SITE_URL}${meta.canonical}`;
  const fullImage = meta.image ? `${SITE_URL}${meta.image}` : `${SITE_URL}/og-image.png`;
  const ogType = meta.type || "website";

  const h1Text = escapeHtml(meta.title.split(" | ")[0].split(" — ")[0]);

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

  // Inject additional meta tags for richer SEO signals
  const extraTags = [
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
  ];
  if (ogType === "article") {
    extraTags.push(`<meta property="article:publisher" content="${SITE_URL}" />`);
  }
  result = result.replace(
    /<link rel="canonical"/,
    `${extraTags.join("\n    ")}\n    <link rel="canonical"`
  );

  result = result.replace(
    '<div id="root"></div>',
    `<h1 style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap">${h1Text}</h1><nav aria-label="Legal" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap"><a href="${SITE_URL}/privacy">Privacy Policy</a><a href="${SITE_URL}/contact">Contact</a></nav><div id="root"></div>`
  );

  return result;
}
