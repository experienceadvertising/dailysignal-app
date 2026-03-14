import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ToolCard } from "@/components/tool-card";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Tool } from "@shared/schema";
import {
  Bookmark, BookmarkCheck, ExternalLink, Star, Zap, Users,
  Layers, DollarSign, BarChart3, Package, CheckCircle2, Building2, Lock,
  ArrowRight, ChevronRight, HelpCircle, Sparkles
} from "lucide-react";
import { SEOHead } from "@/components/seo-head";
import { Helmet } from "react-helmet-async";

const pricingColors: Record<string, string> = {
  free: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  freemium: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  paid: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
};

const difficultyColors: Record<string, string> = {
  beginner: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  intermediate: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  advanced: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const difficultyDescriptions: Record<string, string> = {
  beginner: "easy to pick up with no prior AI experience needed",
  intermediate: "requires some familiarity with AI concepts and tools",
  advanced: "best suited for experienced AI practitioners and developers",
};

function getUseCaseDescription(toolName: string, industry: string): string {
  const key = industry.toLowerCase();
  const descriptions: Record<string, string> = {
    development: `Integrate ${toolName} into your development pipeline to automate code reviews, streamline CI/CD processes, and accelerate shipping cycles.`,
    marketing: `Leverage ${toolName} to create data-driven campaigns, automate content distribution, and measure ROI across channels.`,
    healthcare: `Deploy ${toolName} in clinical workflows to improve patient outcomes, streamline documentation, and ensure compliance.`,
    finance: `Use ${toolName} to automate financial analysis, detect anomalies, and generate real-time reporting dashboards.`,
    design: `Incorporate ${toolName} into your design workflow to rapidly prototype, generate variations, and test visual concepts.`,
    sales: `Empower your sales team with ${toolName} to identify prospects, personalize outreach, and close deals faster.`,
    hr: `Streamline talent management with ${toolName} for smarter recruiting, onboarding automation, and employee engagement.`,
    education: `Transform learning experiences with ${toolName} through personalized content, automated grading, and student analytics.`,
    product: `Accelerate product development with ${toolName} for user research, feature prioritization, and rapid iteration.`,
    security: `Strengthen your security posture with ${toolName} for threat detection, vulnerability scanning, and incident response.`,
  };
  return descriptions[key] || `Transform your ${industry.toLowerCase()} workflows with ${toolName}'s AI-powered capabilities for increased efficiency and better outcomes.`;
}

function formatYcBatch(batch: string | null | undefined): string {
  if (!batch) return "";
  const match = batch.match(/^([SWF])(\d{2,4})$/i);
  if (!match) return batch;
  const seasonMap: Record<string, string> = { S: "Summer", W: "Winter", F: "Fall" };
  const season = seasonMap[match[1].toUpperCase()] || match[1];
  const year = match[2].length === 2 ? `20${match[2]}` : match[2];
  return `${season} ${year}`;
}

function generatePricingDescription(tool: Tool): string {
  const name = tool.name;
  switch (tool.pricingType) {
    case "free":
      return `${name} is completely free to use, making it an accessible option for individuals, startups, and teams looking to leverage AI ${tool.category.toLowerCase()} capabilities without any upfront investment.`;
    case "freemium":
      return `${name} offers a free tier with core functionality, plus premium plans that unlock advanced features, higher usage limits, and priority support for teams that need more.`;
    case "paid":
      return `${name} is a premium AI tool with paid plans designed for professionals and organizations that need robust ${tool.category.toLowerCase()} capabilities with dedicated support.`;
    default:
      return `${name} provides AI-powered ${tool.category.toLowerCase()} capabilities. Sign up to learn about current pricing and available plans.`;
  }
}

function generateFAQs(tool: Tool): Array<{ question: string; answer: string }> {
  const faqs: Array<{ question: string; answer: string }> = [];
  const isYc = tool.source === "yc";

  faqs.push({
    question: `What is ${tool.name}?`,
    answer: tool.descriptionShort
      ? `${tool.name} is ${tool.descriptionShort.charAt(0).toLowerCase()}${tool.descriptionShort.slice(1)}${tool.descriptionShort.endsWith(".") ? "" : "."} It falls under the ${tool.category} category of AI tools${isYc ? " and is backed by Y Combinator" : ""}.`
      : `${tool.name} is an AI-powered ${tool.category.toLowerCase()} tool${isYc ? " backed by Y Combinator" : ""} designed to help professionals and teams work more efficiently.`,
  });

  if (tool.pricingType) {
    faqs.push({
      question: `Is ${tool.name} free to use?`,
      answer: tool.pricingType === "free"
        ? `Yes, ${tool.name} is completely free to use. You can get started right away without any payment or credit card.`
        : tool.pricingType === "freemium"
          ? `${tool.name} offers a free plan with basic features, plus paid plans that unlock advanced capabilities and higher usage limits.`
          : `${tool.name} is a paid tool. It offers premium AI ${tool.category.toLowerCase()} features for professionals who need production-grade capabilities.`,
    });
  }

  if (tool.difficultyLevel) {
    faqs.push({
      question: `Is ${tool.name} suitable for beginners?`,
      answer: tool.difficultyLevel === "beginner"
        ? `Yes, ${tool.name} is designed to be beginner-friendly. No prior AI experience is needed to get started, and the interface is intuitive enough for anyone to pick up quickly.`
        : tool.difficultyLevel === "intermediate"
          ? `${tool.name} is rated as intermediate difficulty. While some familiarity with AI tools is helpful, most users can get productive within a short learning curve.`
          : `${tool.name} is an advanced AI tool best suited for experienced practitioners. It offers powerful capabilities but requires some technical knowledge to use effectively.`,
    });
  }

  if (tool.industries && tool.industries.length > 0) {
    faqs.push({
      question: `What industries use ${tool.name}?`,
      answer: `${tool.name} is used across multiple industries including ${tool.industries.join(", ")}. Its ${tool.category.toLowerCase()} capabilities make it versatile enough to adapt to various professional workflows.`,
    });
  }

  if (isYc) {
    faqs.push({
      question: `Is ${tool.name} backed by investors?`,
      answer: `Yes, ${tool.name} is a Y Combinator${tool.ycBatch ? ` ${formatYcBatch(tool.ycBatch)}` : ""} company. Y Combinator is the world's most prestigious startup accelerator, having backed companies like Airbnb, Stripe, and Dropbox.`,
    });
  }

  faqs.push({
    question: `What are the best alternatives to ${tool.name}?`,
    answer: `DailySignal.app tracks over 1,482 AI tools across every category. Sign up free to discover personalized alternatives to ${tool.name} matched to your specific industry, skill level, and goals.`,
  });

  return faqs;
}

function generateWhoUsesContent(tool: Tool): string[] {
  const audiences: string[] = [];
  const cat = tool.category.toLowerCase();

  if (tool.difficultyLevel === "beginner") {
    audiences.push(`Beginners exploring AI ${cat} for the first time`);
  }
  if (tool.difficultyLevel === "advanced") {
    audiences.push(`Senior engineers and AI researchers building production systems`);
  }

  if (tool.industries && tool.industries.length > 0) {
    tool.industries.slice(0, 3).forEach((ind) => {
      audiences.push(`${ind} professionals looking to automate workflows`);
    });
  }

  const categoryAudiences: Record<string, string[]> = {
    productivity: ["Remote teams managing complex projects", "Managers streamlining operations and reporting"],
    analytics: ["Data analysts building dashboards and reports", "Business intelligence teams making data-driven decisions"],
    development: ["Software engineers automating code generation", "DevOps teams optimizing deployment pipelines"],
    content: ["Content marketers creating at scale", "Social media managers automating publishing"],
    design: ["Product designers prototyping interfaces", "Creative teams generating visual assets"],
    marketing: ["Growth marketers running multi-channel campaigns", "Brand strategists analyzing market trends"],
  };

  const catAudiences = categoryAudiences[cat] || [
    `Professionals in ${tool.category} seeking AI-powered efficiency`,
    `Teams looking to automate repetitive ${cat} tasks`,
  ];
  audiences.push(...catAudiences);

  if (tool.pricingType === "free") {
    audiences.push("Startups and solo founders on a budget");
  }

  return audiences.slice(0, 5);
}

export default function ToolDetailPage() {
  const [, params] = useRoute("/tools/:slug");
  const slug = params?.slug;
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tool, isLoading } = useQuery<Tool>({
    queryKey: ["/api/tools", slug],
    queryFn: async () => {
      const res = await fetch(`/api/tools/${slug}`);
      if (!res.ok) throw new Error("Tool not found");
      return res.json();
    },
    enabled: !!slug,
  });

  const { data: similarTools } = useQuery<Tool[]>({
    queryKey: ["/api/tools", slug, "similar"],
    queryFn: async () => {
      const res = await fetch(`/api/tools/${slug}/similar`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!slug,
  });

  const { data: bookmarkedIds } = useQuery<string[]>({
    queryKey: ["/api/bookmarks"],
    enabled: isAuthenticated,
  });

  const isBookmarked = tool ? (bookmarkedIds?.includes(tool.id) ?? false) : false;

  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      if (!tool) return;
      await apiRequest("POST", "/api/bookmarks", { toolId: tool.id });
    },
    onMutate: async () => {
      if (!tool) return;
      await queryClient.cancelQueries({ queryKey: ["/api/bookmarks"] });
      const prev = queryClient.getQueryData<string[]>(["/api/bookmarks"]);
      queryClient.setQueryData<string[]>(["/api/bookmarks"], (old = []) =>
        old.includes(tool.id) ? old.filter((id) => id !== tool.id) : [...old, tool.id]
      );
      return { prev };
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(["/api/bookmarks"], context?.prev);
      toast({ title: "Error", description: "Failed to update bookmark", variant: "destructive" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
    },
  });

  const features = (tool?.features as string[] | null) ?? [];
  const isYc = tool?.source === "yc";

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <Skeleton className="h-4 w-48" />
        <div className="flex items-center gap-4">
          <Skeleton className="w-16 h-16 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-32" />
          </div>
        </div>
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!tool) {
    return (
      <Card className="p-12 text-center max-w-lg mx-auto">
        <h2 className="font-semibold text-xl mb-2">Tool not found</h2>
        <p className="text-muted-foreground mb-4">The tool you're looking for doesn't exist.</p>
        <Link href="/tools">
          <Button data-testid="button-back-not-found">Back to Tools</Button>
        </Link>
      </Card>
    );
  }

  const seoDescription = `${tool.name} is ${tool.descriptionShort ? tool.descriptionShort.slice(0, 120) : `an AI-powered ${tool.category.toLowerCase()} tool`}. Compare pricing, features, use cases${isYc ? ". YC-backed" : ""}. Find the best AI ${tool.category.toLowerCase()} tools at DailySignal.app.`;
  const seoTitle = `${tool.name} Review 2025 - ${tool.category} AI Tool${isYc ? " (YC-Backed)" : ""} | Pricing, Features & Alternatives`;
  const seoKeywords = `${tool.name}, ${tool.name} review, ${tool.name} pricing, ${tool.name} alternatives, ${tool.name} features, ${tool.category} AI tool, best ${tool.category.toLowerCase()} AI tools, AI ${tool.category.toLowerCase()} software, ${tool.name} vs competitors${isYc ? `, ${tool.name} Y Combinator` : ""}${tool.industries ? `, ${tool.industries.slice(0, 3).map(i => `${tool.name} for ${i.toLowerCase()}`).join(", ")}` : ""}`;

  const logoUrl = tool.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(tool.name)}&size=128&background=6366f1&color=fff&bold=true`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.descriptionShort || `AI-powered ${tool.category.toLowerCase()} tool`,
    applicationCategory: tool.category,
    image: logoUrl,
    url: tool.websiteUrl || undefined,
    offers: tool.pricingType ? {
      "@type": "Offer",
      price: tool.pricingType === "free" ? "0" : undefined,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    } : undefined,
    aggregateRating: undefined,
    operatingSystem: "Web",
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: typeof window !== "undefined" ? window.location.origin : "" },
      { "@type": "ListItem", position: 2, name: "AI Tools", item: `${typeof window !== "undefined" ? window.location.origin : ""}/tools` },
      { "@type": "ListItem", position: 3, name: tool.category, item: `${typeof window !== "undefined" ? window.location.origin : ""}/tools/category/${encodeURIComponent(tool.category)}` },
      { "@type": "ListItem", position: 4, name: tool.name },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: generateFAQs(tool).map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const faqs = generateFAQs(tool);
  const whoUses = generateWhoUsesContent(tool);

  return (
    <div className="space-y-10 max-w-4xl mx-auto">
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords={seoKeywords}
        canonicalPath={`/tools/${tool.slug}`}
        ogImage={logoUrl}
        jsonLd={jsonLd}
      />

      <Helmet>
        <script type="application/ld+json">{JSON.stringify(breadcrumbJsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
      </Helmet>

      <nav aria-label="Breadcrumb" data-testid="nav-breadcrumb">
        <ol className="flex items-center gap-1.5 text-sm text-muted-foreground flex-wrap">
          <li>
            <Link href="/" className="transition-colors" data-testid="breadcrumb-home">Home</Link>
          </li>
          <ChevronRight className="w-3.5 h-3.5" />
          <li>
            <Link href="/tools" className="transition-colors" data-testid="breadcrumb-tools">AI Tools</Link>
          </li>
          <ChevronRight className="w-3.5 h-3.5" />
          <li>
            <Link href={`/tools/category/${encodeURIComponent(tool.category)}`} className="transition-colors" data-testid="breadcrumb-category">{tool.category}</Link>
          </li>
          <ChevronRight className="w-3.5 h-3.5" />
          <li className="text-foreground font-medium truncate max-w-[200px]" data-testid="breadcrumb-current">{tool.name}</li>
        </ol>
      </nav>

      {isYc && (
        <div
          className="rounded-md px-4 py-2.5 flex items-center gap-2 flex-wrap"
          style={{
            background: "linear-gradient(135deg, rgba(251,146,60,0.15) 0%, rgba(249,115,22,0.08) 100%)",
          }}
          data-testid="banner-yc-gradient"
        >
          <Building2 className="w-4 h-4 text-orange-600 dark:text-orange-400" />
          <span className="text-sm font-medium text-orange-700 dark:text-orange-400">
            Y Combinator {formatYcBatch(tool.ycBatch)} Company
          </span>
        </div>
      )}

      <header className="flex flex-col sm:flex-row items-start gap-5 flex-wrap">
        <img
          src={logoUrl}
          alt={`${tool.name} logo - ${tool.category} AI tool`}
          className="w-16 h-16 rounded-md object-cover flex-shrink-0"
          data-testid="img-tool-logo"
        />
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold" data-testid="text-tool-detail-name">{tool.name}</h1>
          <p className="text-muted-foreground mt-1" data-testid="text-tool-tagline">
            {tool.category} AI Tool{isYc ? ` \u00B7 YC ${tool.ycBatch || "Backed"}` : ""}
            {tool.pricingType ? ` \u00B7 ${tool.pricingType.charAt(0).toUpperCase() + tool.pricingType.slice(1)}` : ""}
          </p>
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <Link href={`/tools/category/${encodeURIComponent(tool.category)}`}>
              <Badge variant="secondary" className="cursor-pointer" data-testid="badge-category-link">{tool.category}</Badge>
            </Link>
            {tool.pricingType && (
              <Badge variant="outline" className={pricingColors[tool.pricingType] || ""} data-testid="badge-pricing">
                {tool.pricingType}
              </Badge>
            )}
            {tool.difficultyLevel && (
              <Badge variant="outline" className={difficultyColors[tool.difficultyLevel] || ""} data-testid="badge-difficulty">
                {tool.difficultyLevel}
              </Badge>
            )}
            {isYc && (
              <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" data-testid="badge-yc-detail">
                YC {tool.ycBatch}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
          {isAuthenticated && (
            <Button
              variant="outline"
              onClick={() => bookmarkMutation.mutate()}
              data-testid="button-bookmark-detail"
            >
              {isBookmarked ? (
                <BookmarkCheck className="w-4 h-4 mr-1.5 text-primary" />
              ) : (
                <Bookmark className="w-4 h-4 mr-1.5" />
              )}
              {isBookmarked ? "Saved" : "Save"}
            </Button>
          )}
          {tool.websiteUrl && (
            <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer" data-testid="link-tool-website">
              <Button data-testid="button-try-tool">
                Try {tool.name} <ExternalLink className="w-4 h-4 ml-1.5" />
              </Button>
            </a>
          )}
        </div>
      </header>

      <section data-testid="section-what-is">
        <h2 className="text-2xl font-bold mb-4">What is {tool.name}?</h2>
        <Card className="p-6">
          <p className="leading-relaxed text-foreground" data-testid="text-what-is-description">
            {tool.descriptionLong || tool.descriptionShort || `${tool.name} is an AI-powered ${tool.category.toLowerCase()} tool designed to help professionals and teams work more efficiently.`}
          </p>
          {isYc && (
            <p className="text-muted-foreground mt-4" data-testid="text-yc-context">
              {tool.name} is a Y Combinator{tool.ycBatch ? ` ${formatYcBatch(tool.ycBatch)}` : ""} company{tool.ycTeamSize ? ` with a team of ${tool.ycTeamSize}` : ""}. YC companies undergo rigorous selection and receive funding, mentorship, and access to a powerful alumni network that includes Airbnb, Stripe, and DoorDash.
            </p>
          )}
          {features.length > 0 && (
            <div className="mt-6 pt-6 border-t">
              <h3 className="font-semibold mb-4 flex items-center gap-2 flex-wrap">
                <Star className="w-4 h-4 text-primary" /> Key Highlights
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {features.slice(0, 4).map((f: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm" data-testid={`text-feature-highlight-${i}`}>
                    <Zap className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              {features.length > 4 && !isAuthenticated && (
                <p className="text-sm text-muted-foreground mt-3">
                  +{features.length - 4} more features. <a href="/auth?mode=register" className="text-primary font-medium" data-testid="link-signup-features">Sign up free</a> to see the complete feature list.
                </p>
              )}
              {features.length > 4 && isAuthenticated && (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  {features.slice(4).map((f: string, i: number) => (
                    <li key={i + 4} className="flex items-start gap-2 text-sm">
                      <Zap className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Card>
      </section>

      <section data-testid="section-quick-facts">
        <h2 className="text-2xl font-bold mb-4">Quick Facts About {tool.name}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <Card className="p-4 text-center" data-testid="fact-category">
            <Layers className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
            <p className="text-xs text-muted-foreground mb-1">Category</p>
            <p className="text-sm font-medium">{tool.category}</p>
          </Card>
          <Card className="p-4 text-center" data-testid="fact-pricing">
            <DollarSign className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
            <p className="text-xs text-muted-foreground mb-1">Pricing</p>
            <p className="text-sm font-medium capitalize">{tool.pricingType || "N/A"}</p>
          </Card>
          <Card className="p-4 text-center" data-testid="fact-difficulty">
            <BarChart3 className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
            <p className="text-xs text-muted-foreground mb-1">Difficulty</p>
            <p className="text-sm font-medium capitalize">{tool.difficultyLevel || "N/A"}</p>
          </Card>
          <Card className="p-4 text-center" data-testid="fact-features">
            <Package className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
            <p className="text-xs text-muted-foreground mb-1">Features</p>
            <p className="text-sm font-medium">{features.length}</p>
          </Card>
          <Card className="p-4 text-center" data-testid="fact-source">
            <Building2 className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
            <p className="text-xs text-muted-foreground mb-1">Source</p>
            <p className="text-sm font-medium">{isYc ? "Y Combinator" : "Curated"}</p>
          </Card>
        </div>
      </section>

      {tool.pricingType && (
        <section data-testid="section-pricing">
          <h2 className="text-2xl font-bold mb-4">{tool.name} Pricing</h2>
          <Card className="p-6">
            <div className="flex items-start gap-3 flex-wrap">
              <DollarSign className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <Badge variant="outline" className={`mb-3 ${pricingColors[tool.pricingType] || ""}`} data-testid="badge-pricing-section">
                  {tool.pricingType.charAt(0).toUpperCase() + tool.pricingType.slice(1)}
                </Badge>
                <p className="text-muted-foreground leading-relaxed" data-testid="text-pricing-description">
                  {generatePricingDescription(tool)}
                </p>
                {!isAuthenticated && (
                  <p className="text-sm mt-3">
                    <a href="/auth?mode=register" className="text-primary font-medium" data-testid="link-signup-pricing">Sign up free</a> to get personalized pricing comparisons with similar {tool.category.toLowerCase()} tools.
                  </p>
                )}
              </div>
            </div>
          </Card>
        </section>
      )}

      <section data-testid="section-who-uses">
        <h2 className="text-2xl font-bold mb-4">Who Uses {tool.name}?</h2>
        <Card className="p-6">
          <div className="space-y-3">
            {whoUses.map((audience, i) => (
              <div key={i} className="flex items-start gap-3" data-testid={`text-audience-${i}`}>
                <Users className="w-4 h-4 text-primary flex-shrink-0 mt-1" />
                <span className="text-muted-foreground">{audience}</span>
              </div>
            ))}
          </div>
          {tool.difficultyLevel && (
            <p className="mt-4 text-sm text-muted-foreground border-t pt-4" data-testid="text-difficulty-context">
              {tool.name} is rated <strong className="text-foreground">{tool.difficultyLevel}</strong> difficulty, meaning it's {difficultyDescriptions[tool.difficultyLevel] || "accessible to a wide range of users"}.
            </p>
          )}
        </Card>
      </section>

      {tool.industries && tool.industries.length > 0 && (
        <section data-testid="section-use-cases">
          <h2 className="text-2xl font-bold mb-4">{tool.name} Use Cases by Industry</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tool.industries.slice(0, isAuthenticated ? undefined : 2).map((industry: string) => (
              <Card key={industry} className="p-5" data-testid={`card-use-case-${industry.toLowerCase()}`}>
                <Badge variant="secondary" className="mb-3">{industry}</Badge>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {getUseCaseDescription(tool.name, industry)}
                </p>
              </Card>
            ))}
          </div>
          {!isAuthenticated && tool.industries.length > 2 && (
            <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="w-4 h-4" />
              <span>
                +{tool.industries.length - 2} more industry use cases. <a href="/auth?mode=register" className="text-primary font-medium" data-testid="link-signup-usecases">Sign up free</a> to unlock all.
              </span>
            </div>
          )}
        </section>
      )}

      {!isAuthenticated && (
        <section data-testid="section-cta-main">
          <Card className="p-8 border-primary/20 bg-primary/5">
            <div className="text-center max-w-xl mx-auto">
              <Sparkles className="w-10 h-10 text-primary mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-3" data-testid="text-cta-headline">
                Get Personalized {tool.category} Tool Recommendations
              </h2>
              <p className="text-muted-foreground mb-6 leading-relaxed" data-testid="text-cta-description">
                Sign up free to unlock full insights on {tool.name}, compare it with {similarTools?.length || "similar"} alternatives, save tools to your toolkit, and receive personalized AI tool recommendations matched to your industry and goals.
              </p>
              <div className="flex items-center justify-center gap-4 flex-wrap">
                <a href="/auth?mode=register" data-testid="link-cta-register">
                  <Button size="lg" data-testid="button-cta-register">
                    Sign Up Free <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </a>
              </div>
              <div className="flex items-center justify-center gap-6 mt-6 text-sm text-muted-foreground flex-wrap">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 2,000+ AI tools
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Personalized recommendations
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Weekly digests
                </span>
              </div>
            </div>
          </Card>
        </section>
      )}

      <section data-testid="section-faq">
        <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions About {tool.name}</h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <Card key={i} className="p-5" data-testid={`card-faq-${i}`}>
              <h3 className="font-semibold flex items-start gap-2" data-testid={`text-faq-question-${i}`}>
                <HelpCircle className="w-4 h-4 text-primary flex-shrink-0 mt-1" />
                {faq.question}
              </h3>
              <p className="text-muted-foreground mt-2 ml-6 leading-relaxed" data-testid={`text-faq-answer-${i}`}>
                {faq.answer}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {isYc && (
        <section data-testid="section-yc-details">
          <h2 className="text-2xl font-bold mb-4">{tool.name} & Y Combinator</h2>
          <Card className="p-6">
            <div className="flex items-start gap-3 mb-4 flex-wrap">
              <Building2 className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
              <h3 className="font-semibold text-lg">About {tool.name}'s YC Journey</h3>
            </div>
            <p className="text-muted-foreground leading-relaxed" data-testid="text-yc-journey">
              {tool.name} participated in Y Combinator{tool.ycBatch ? `'s ${formatYcBatch(tool.ycBatch)} batch` : ""}, the world's most selective startup accelerator with an acceptance rate under 2%. 
              {tool.ycTeamSize ? ` The company currently has a team of ${tool.ycTeamSize} members.` : ""} 
              {tool.ycStatus ? ` Current status: ${tool.ycStatus}.` : ""} 
              YC alumni collectively are worth over $600 billion and include companies like Airbnb, Stripe, Coinbase, and DoorDash.
            </p>
            <div className="flex items-center gap-3 mt-4 flex-wrap">
              {tool.ycBatch && (
                <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" data-testid="badge-yc-batch">
                  {formatYcBatch(tool.ycBatch)}
                </Badge>
              )}
              {tool.ycTeamSize && (
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground" data-testid="text-yc-team-size">
                  <Users className="w-4 h-4" />
                  {tool.ycTeamSize} team members
                </span>
              )}
              {tool.ycStatus && (
                <Badge variant="outline" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" data-testid="badge-yc-status">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  {tool.ycStatus}
                </Badge>
              )}
              {tool.ycUrl && (
                <a href={tool.ycUrl} target="_blank" rel="noopener noreferrer" data-testid="link-yc-profile">
                  <Button variant="outline" size="sm">
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                    YC Profile
                  </Button>
                </a>
              )}
            </div>
          </Card>
        </section>
      )}

      {similarTools && similarTools.length > 0 && (
        <section data-testid="section-alternatives">
          <h2 className="text-2xl font-bold mb-2">Best {tool.name} Alternatives & Similar {tool.category} Tools</h2>
          <p className="text-muted-foreground mb-4 leading-relaxed" data-testid="text-alternatives-intro">
            Looking for alternatives to {tool.name}? Explore these AI-powered {tool.category.toLowerCase()} tools that offer similar capabilities. Compare features, pricing, and difficulty levels to find the perfect fit for your workflow.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {similarTools.map((t) => (
              <ToolCard
                key={t.id}
                tool={t}
                showBookmark={isAuthenticated}
                isBookmarked={bookmarkedIds?.includes(t.id) ?? false}
              />
            ))}
          </div>
          <div className="mt-4 text-center">
            <Link href={`/tools/category/${encodeURIComponent(tool.category)}`}>
              <Button variant="outline" data-testid="button-view-category">
                View all {tool.category} tools <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          </div>
        </section>
      )}

      {!isAuthenticated && (
        <section data-testid="section-cta-bottom">
          <Card className="p-6 border-primary/20 bg-primary/5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-wrap">
              <Lock className="w-8 h-8 text-primary flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg" data-testid="text-cta-bottom-headline">Don't miss out on the best AI tools for your workflow</h3>
                <p className="text-sm text-muted-foreground mt-1" data-testid="text-cta-bottom-description">
                  Join thousands of professionals who discover and compare AI tools tailored to their industry. Get weekly digests, save your favorites, and stay ahead of the AI curve.
                </p>
              </div>
              <a href="/auth?mode=register" data-testid="link-cta-bottom-register">
                <Button data-testid="button-cta-bottom-register">
                  Start Free <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </a>
            </div>
          </Card>
        </section>
      )}

      <nav aria-label="Related categories" className="border-t pt-8" data-testid="nav-related-categories">
        <h3 className="font-semibold mb-3 text-sm text-muted-foreground uppercase tracking-wide">Explore More AI Tool Categories</h3>
        <div className="flex items-center gap-2 flex-wrap">
          {["Productivity", "Analytics", "Development", "Content", "Design", "Marketing"].filter(c => c !== tool.category).map((cat) => (
            <Link key={cat} href={`/tools/category/${encodeURIComponent(cat)}`}>
              <Badge variant="outline" className="cursor-pointer" data-testid={`link-related-category-${cat.toLowerCase()}`}>
                {cat}
              </Badge>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
