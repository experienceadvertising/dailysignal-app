import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SEOHead } from "@/components/seo-head";
import { Helmet } from "react-helmet-async";
import type { Tool } from "@shared/schema";
import {
  ArrowRight, Layers, Sparkles, TrendingUp, Target,
  BarChart3, Code2, Palette, Megaphone, FileText, Lightbulb,
  ArrowLeft, Lock, CheckCircle, Users, Zap
} from "lucide-react";

const categoryMeta: Record<string, {
  icon: typeof Layers;
  headline: string;
  intro: string;
  benefits: string[];
  whoItsFor: string;
  whyItMatters: string;
  keywords: string;
}> = {
  Productivity: {
    icon: TrendingUp,
    headline: "AI Productivity Tools",
    intro: "Supercharge your workflow with AI-powered productivity tools that automate repetitive tasks, streamline project management, and help teams accomplish more in less time. From intelligent scheduling to automated document processing, these tools are transforming how professionals work across every industry.",
    benefits: [
      "Automate repetitive tasks and save hours every week",
      "Intelligent scheduling and calendar management",
      "AI-powered document creation and summarization",
      "Smart project management and task prioritization",
      "Automated data entry and form processing",
      "Real-time collaboration with AI assistance",
    ],
    whoItsFor: "Whether you're a solo entrepreneur, remote team lead, or enterprise executive, AI productivity tools adapt to your workflow. They're especially valuable for professionals managing multiple projects, processing large volumes of information, or looking to eliminate manual busywork from their day.",
    whyItMatters: "Studies show that knowledge workers spend up to 60% of their time on routine tasks that AI can handle. By adopting the right AI productivity tools, teams report saving 10-15 hours per week while improving output quality. The best tools learn your patterns and become more effective over time.",
    keywords: "AI productivity tools, AI automation, workflow automation, AI project management, AI task management, productivity AI software",
  },
  Analytics: {
    icon: BarChart3,
    headline: "AI Analytics Tools",
    intro: "Unlock deeper insights from your data with AI-powered analytics platforms that go beyond traditional dashboards. These tools use machine learning to detect patterns, forecast trends, and surface actionable recommendations that drive smarter business decisions.",
    benefits: [
      "Predictive analytics and trend forecasting",
      "Automated anomaly and outlier detection",
      "Natural language data querying — ask questions in plain English",
      "Real-time KPI monitoring and alerting",
      "Customer behavior analysis and segmentation",
      "Automated report generation and visualization",
    ],
    whoItsFor: "Data analysts, business intelligence teams, marketing managers, product leaders, and executives who need to make data-driven decisions quickly. These tools are particularly powerful for organizations sitting on large datasets that are too complex for manual analysis.",
    whyItMatters: "Companies using AI analytics make decisions 5x faster and are 2x more likely to be in the top quartile of financial performance. AI analytics tools democratize data access, allowing non-technical team members to generate insights without SQL or coding skills.",
    keywords: "AI analytics tools, AI data analysis, predictive analytics, AI business intelligence, machine learning analytics, AI reporting",
  },
  Development: {
    icon: Code2,
    headline: "AI Development Tools",
    intro: "Accelerate software development with AI-powered coding assistants, automated testing, and intelligent DevOps tools. From code generation and review to bug detection and deployment, these platforms help engineering teams ship faster with fewer errors.",
    benefits: [
      "AI code generation and autocomplete across languages",
      "Automated code review and quality analysis",
      "Intelligent bug detection and debugging assistance",
      "AI-powered testing and test case generation",
      "Automated documentation and API generation",
      "DevOps automation and infrastructure management",
    ],
    whoItsFor: "Software engineers, full-stack developers, DevOps teams, CTOs, and engineering managers looking to boost developer velocity. Particularly valuable for teams working with large codebases, managing complex deployments, or onboarding junior developers.",
    whyItMatters: "Engineering teams using AI development tools report 30-55% productivity improvements. These tools reduce context-switching, catch bugs before they reach production, and let developers focus on creative problem-solving rather than boilerplate code.",
    keywords: "AI development tools, AI coding assistant, AI code generation, AI developer tools, automated testing AI, AI DevOps",
  },
  Content: {
    icon: FileText,
    headline: "AI Content Creation Tools",
    intro: "Create compelling content at scale with AI tools that assist with writing, editing, repurposing, and optimizing content across every format. From blog posts and social media to video scripts and email campaigns, these tools help content teams produce more without sacrificing quality.",
    benefits: [
      "AI-powered writing and copywriting assistance",
      "Content repurposing across formats and channels",
      "SEO optimization and keyword research",
      "Automated editing, proofreading, and tone adjustment",
      "Video and podcast transcription and summarization",
      "Personalized content recommendations and A/B testing",
    ],
    whoItsFor: "Content marketers, copywriters, social media managers, bloggers, journalists, and communication teams. These tools scale content production whether you're a one-person creator or a 50-person content team.",
    whyItMatters: "Content demand has increased 300% in recent years while team sizes remain flat. AI content tools bridge this gap by handling first drafts, research, and optimization — freeing human creators to focus on strategy, storytelling, and brand voice.",
    keywords: "AI content creation tools, AI writing assistant, AI copywriting, content AI tools, AI content generator, AI editing tools",
  },
  Design: {
    icon: Palette,
    headline: "AI Design Tools",
    intro: "Transform your creative workflow with AI design tools that generate visuals, edit images, create brand assets, and prototype user interfaces in minutes instead of hours. These tools augment designer creativity while dramatically reducing production time.",
    benefits: [
      "AI image generation and visual concept creation",
      "Automated background removal and image editing",
      "Brand asset generation and style consistency",
      "UI/UX prototyping with AI-generated layouts",
      "Batch image processing and resizing",
      "AI-powered logo and graphic design",
    ],
    whoItsFor: "Graphic designers, UI/UX designers, brand managers, creative directors, and marketing teams who need high-quality visuals quickly. Also valuable for non-designers who need professional-looking assets without specialized design skills.",
    whyItMatters: "Design bottlenecks slow down entire organizations. AI design tools cut production time by 60-80% for common assets while maintaining brand consistency. They enable rapid prototyping and A/B testing of visual concepts at a fraction of traditional costs.",
    keywords: "AI design tools, AI image generation, AI graphic design, AI UI design, AI visual tools, automated design software",
  },
  Marketing: {
    icon: Megaphone,
    headline: "AI Marketing Tools",
    intro: "Drive growth with AI marketing tools that optimize campaigns, personalize customer experiences, and maximize ROI across every channel. From ad targeting to email personalization, these platforms use machine learning to make every marketing dollar work harder.",
    benefits: [
      "AI-powered ad targeting and bid optimization",
      "Personalized email campaigns and customer journeys",
      "Social media scheduling and content optimization",
      "Marketing attribution and ROI measurement",
      "Lead scoring and conversion prediction",
      "Competitive analysis and market intelligence",
    ],
    whoItsFor: "Digital marketers, growth hackers, CMOs, demand gen managers, and marketing agencies. These tools are essential for teams running multi-channel campaigns, managing large customer databases, or trying to prove marketing ROI.",
    whyItMatters: "AI marketing tools deliver 20-40% improvements in campaign performance by continuously optimizing targeting, messaging, and timing. They turn data into actionable insights and automate the tedious parts of marketing so teams can focus on creative strategy.",
    keywords: "AI marketing tools, AI advertising, AI email marketing, marketing automation AI, AI campaign optimization, AI lead generation",
  },
};

const defaultMeta = {
  icon: Layers,
  headline: "AI Tools",
  intro: "Discover powerful AI-powered tools designed to transform how you work. Browse our curated collection of the best artificial intelligence solutions, vetted and organized to help you find exactly what you need.",
  benefits: [
    "AI-powered automation for common tasks",
    "Intelligent recommendations and suggestions",
    "Time-saving workflows and integrations",
    "Data-driven insights and reporting",
    "Scalable solutions for teams of any size",
    "Continuous improvement through machine learning",
  ],
  whoItsFor: "Professionals across all industries who want to leverage artificial intelligence to work smarter, faster, and more effectively.",
  whyItMatters: "AI tools are no longer optional — they're essential for staying competitive. Early adopters gain significant advantages in productivity, quality, and speed-to-market.",
  keywords: "AI tools, artificial intelligence tools, AI software, best AI tools",
};

export default function CategoryPage() {
  const [, params] = useRoute("/tools/category/:category");
  const categorySlug = params?.category;

  const { data, isLoading } = useQuery<{ category: string; count: number; tools: Tool[] }>({
    queryKey: ["/api/tools/category", categorySlug],
    queryFn: async () => {
      const res = await fetch(`/api/tools/category/${categorySlug}`);
      if (!res.ok) throw new Error("Category not found");
      return res.json();
    },
    enabled: !!categorySlug,
  });

  const { data: allCategories } = useQuery<{ category: string; count: number }[]>({
    queryKey: ["/api/tools/categories"],
  });

  const meta = (categorySlug && categoryMeta[categorySlug]) || defaultMeta;
  const CategoryIcon = meta.icon;
  const categoryName = data?.category || categorySlug || "AI Tools";
  const toolCount = data?.count || 0;

  if (isLoading) {
    return (
      <div className="space-y-8 max-w-5xl mx-auto">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-24 w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-md" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-12 text-center max-w-lg mx-auto">
        <h2 className="font-semibold text-xl mb-2">Category not found</h2>
        <p className="text-muted-foreground mb-4">We couldn't find that tool category.</p>
        <Link href="/tools">
          <Button data-testid="button-back-to-tools">Browse All Tools</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-10 max-w-5xl mx-auto">
      <SEOHead
        title={`${meta.headline} - Best ${categoryName} AI Software ${new Date().getFullYear()} | Compare & Review`}
        description={`Discover ${toolCount}+ ${categoryName.toLowerCase()} AI tools. ${meta.intro.slice(0, 150)} Compare features, pricing, difficulty levels, and Y Combinator backing. Find the best ${categoryName.toLowerCase()} AI tool for your workflow.`}
        keywords={`${meta.keywords}, best ${categoryName.toLowerCase()} AI tools ${new Date().getFullYear()}, ${categoryName.toLowerCase()} AI software comparison, top ${categoryName.toLowerCase()} AI apps, ${categoryName.toLowerCase()} automation tools`}
        ogImage="/images/og-category.png"
        canonicalPath={`/tools/category/${categorySlug}`}
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${meta.headline} - Best ${categoryName} AI Software`,
          description: meta.intro,
          url: typeof window !== "undefined" ? `${window.location.origin}/tools/category/${categorySlug}` : `https://dailysignal.app/tools/category/${categorySlug}`,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: toolCount,
            itemListElement: data.tools.slice(0, 10).map((tool: Tool, i: number) => ({
              "@type": "ListItem",
              position: i + 1,
              name: tool.name,
              url: typeof window !== "undefined" ? `${window.location.origin}/tools/${tool.slug}` : `https://dailysignal.app/tools/${tool.slug}`,
            })),
          },
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: typeof window !== "undefined" ? window.location.origin : "https://dailysignal.app" },
              { "@type": "ListItem", position: 2, name: "AI Tools", item: typeof window !== "undefined" ? `${window.location.origin}/tools` : "https://dailysignal.app/tools" },
              { "@type": "ListItem", position: 3, name: categoryName },
            ],
          },
        })}</script>
      </Helmet>

      <Link href="/tools">
        <Button variant="ghost" size="sm" data-testid="button-back-to-tools">
          <ArrowLeft className="w-4 h-4 mr-1.5" /> All Tools
        </Button>
      </Link>

      <div className="space-y-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
            <CategoryIcon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-category-title">
              {meta.headline}
            </h1>
            <p className="text-muted-foreground mt-0.5">
              {toolCount.toLocaleString()} tools available
            </p>
          </div>
        </div>
        <p className="text-base leading-relaxed max-w-3xl" data-testid="text-category-intro">
          {meta.intro}
        </p>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2 flex-wrap" data-testid="text-section-benefits">
          <CheckCircle className="w-5 h-5 text-primary" />
          What {categoryName} AI Tools Can Do
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {meta.benefits.map((benefit, i) => (
            <Card key={i} className="p-4" data-testid={`card-benefit-${i}`}>
              <div className="flex items-start gap-3">
                <Zap className="w-4 h-4 text-primary flex-shrink-0 mt-1" />
                <p className="text-sm">{benefit}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
          <h2 className="text-xl font-bold flex items-center gap-2 flex-wrap" data-testid="text-section-featured">
            <Sparkles className="w-5 h-5 text-primary" />
            Featured {categoryName} Tools
          </h2>
          <Link href={`/tools?category=${categoryName}`}>
            <Button variant="outline" size="sm" data-testid="button-view-all-category">
              View all {toolCount.toLocaleString()} tools <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.tools.map((tool) => (
            <Link key={tool.id} href={`/tools/${tool.slug}`}>
              <Card className="p-4 hover-elevate cursor-pointer h-full" data-testid={`card-category-tool-${tool.slug}`}>
                <div className="flex items-start gap-3 mb-3">
                  <img
                    src={tool.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(tool.name)}&size=64&background=6366f1&color=fff&bold=true`}
                    alt={tool.name}
                    className="w-10 h-10 rounded-md object-cover flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold truncate" data-testid={`text-tool-name-${tool.slug}`}>{tool.name}</p>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      {tool.pricingType && (
                        <Badge variant="outline" className="text-xs">{tool.pricingType}</Badge>
                      )}
                      {tool.source === "yc" && (
                        <Badge className="text-xs bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">YC</Badge>
                      )}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {tool.descriptionShort || "Discover what this AI tool can do for your workflow."}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <Card className="p-6 border-primary/20 bg-primary/5" data-testid="card-cta-register">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-wrap">
          <Lock className="w-8 h-8 text-primary flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg">Get Personalized {categoryName} Tool Recommendations</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Sign up free to unlock AI-powered recommendations based on your industry, goals, and experience level. See detailed comparisons, save your favorites, and get weekly updates on new {categoryName.toLowerCase()} tools.
            </p>
          </div>
          <a href="/auth?mode=register">
            <Button data-testid="button-cta-register">
              Sign Up Free <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </a>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2 flex-wrap" data-testid="text-section-who">
            <Users className="w-5 h-5 text-primary" />
            Who Uses {categoryName} AI Tools
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {meta.whoItsFor}
          </p>
        </div>
        <div>
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2 flex-wrap" data-testid="text-section-why">
            <Lightbulb className="w-5 h-5 text-primary" />
            Why {categoryName} AI Matters
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {meta.whyItMatters}
          </p>
        </div>
      </div>

      {allCategories && allCategories.length > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2 flex-wrap" data-testid="text-section-explore">
            <Target className="w-5 h-5 text-primary" />
            Explore Other AI Tool Categories
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {allCategories
              .filter((c) => c.category !== categoryName)
              .map((cat) => {
                const catMeta = categoryMeta[cat.category];
                const CatIcon = catMeta?.icon || Layers;
                return (
                  <Link key={cat.category} href={`/tools/category/${cat.category}`}>
                    <Card className="p-3 hover-elevate cursor-pointer text-center" data-testid={`link-category-${cat.category.toLowerCase()}`}>
                      <CatIcon className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm font-medium">{cat.category}</p>
                      <p className="text-xs text-muted-foreground">{cat.count.toLocaleString()} tools</p>
                    </Card>
                  </Link>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
