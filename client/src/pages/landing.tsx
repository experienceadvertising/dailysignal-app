import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import type { Tool } from "@shared/schema";
import {
  Zap, BookOpen, TrendingUp, ArrowRight, Sparkles, Star, Shield,
  CalendarDays, Users, Database, UserCheck, Lightbulb, Rocket, Target,
  Mail, GraduationCap, Copy, Newspaper, FileText, Bookmark,
} from "lucide-react";
import { Link } from "wouter";
import { SEOHead } from "@/components/seo-head";
import { Helmet } from "react-helmet-async";

interface SyncStatus {
  toolCount: number;
  lastSyncAt: string | null;
}

function HeroSection() {
  const { data: syncStatus } = useQuery<SyncStatus>({
    queryKey: ["/api/sync/status"],
    queryFn: async () => {
      const res = await fetch("/api/sync/status");
      if (!res.ok) throw new Error("Failed to fetch sync status");
      return res.json();
    },
  });

  const toolCount = syncStatus?.toolCount ?? 0;
  const displayCount = toolCount > 0 ? toolCount : 70;

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-40" />
      <div className="relative max-w-6xl mx-auto px-4 py-24 md:py-32 lg:py-40">
        <div className="text-center space-y-8 max-w-3xl mx-auto">
          <Badge variant="secondary" className="bg-white/15 text-white border-white/20 backdrop-blur-sm px-4 py-1.5 text-sm" data-testid="badge-tool-count">
            <Sparkles className="w-3.5 h-3.5 mr-1.5" />
            {displayCount}+ AI tools, courses, prompts & daily news
          </Badge>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight tracking-tight">
            Learn, Discover & Master AI
            <span className="block bg-gradient-to-r from-cyan-300 to-white bg-clip-text text-transparent">
              at Every Level
            </span>
          </h1>
          <p className="text-lg md:text-xl text-indigo-100 max-w-2xl mx-auto leading-relaxed">
            Your all-in-one AI intelligence platform. Courses with certificates, a ready-to-use prompt library, curated tools, breaking news, and personalized tips — all matched to your industry and skill level.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/auth?mode=register">
              <Button size="lg" className="bg-white text-indigo-700 border-white/80 font-semibold text-base px-8 min-h-12" data-testid="button-start-learning">
                Start Learning Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/tools">
              <Button size="lg" variant="outline" className="text-white border-white/30 bg-white/10 backdrop-blur-sm font-semibold text-base px-8 min-h-12" data-testid="button-browse-tools-hero">
                Explore the Platform
              </Button>
            </Link>
          </div>
          <div className="flex items-center justify-center gap-6 pt-4 text-sm text-indigo-200 flex-wrap">
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4" /> Free forever plan
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="w-4 h-4" /> No credit card required
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4" /> Updated daily
            </span>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}

function StatsBar() {
  const { data: syncStatus } = useQuery<SyncStatus>({
    queryKey: ["/api/sync/status"],
    queryFn: async () => {
      const res = await fetch("/api/sync/status");
      if (!res.ok) throw new Error("Failed to fetch sync status");
      return res.json();
    },
  });

  const toolCount = syncStatus?.toolCount ?? 0;

  return (
    <section className="bg-muted/50 border-y" data-testid="section-stats-bar">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          <div className="flex flex-col items-center gap-2" data-testid="stat-total-tools">
            <Database className="w-6 h-6 text-indigo-500 dark:text-indigo-400" />
            <span className="text-3xl font-bold">{toolCount > 0 ? toolCount.toLocaleString() : "--"}+</span>
            <span className="text-sm text-muted-foreground">AI Tools</span>
          </div>
          <div className="flex flex-col items-center gap-2" data-testid="stat-courses">
            <GraduationCap className="w-6 h-6 text-purple-500 dark:text-purple-400" />
            <span className="text-3xl font-bold">3</span>
            <span className="text-sm text-muted-foreground">Courses with Certificates</span>
          </div>
          <div className="flex flex-col items-center gap-2" data-testid="stat-prompts">
            <Copy className="w-6 h-6 text-emerald-500 dark:text-emerald-400" />
            <span className="text-3xl font-bold">50+</span>
            <span className="text-sm text-muted-foreground">Ready-to-Use Prompts</span>
          </div>
          <div className="flex flex-col items-center gap-2" data-testid="stat-news-sources">
            <Newspaper className="w-6 h-6 text-orange-500 dark:text-orange-400" />
            <span className="text-3xl font-bold">5+</span>
            <span className="text-sm text-muted-foreground">Live News Sources</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ icon: Icon, title, description, linkText, linkHref, testId }: { icon: any; title: string; description: string; linkText?: string; linkHref?: string; testId: string }) {
  return (
    <Card className="p-6 space-y-4 hover-elevate" data-testid={testId}>
      <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <h3 className="text-lg font-semibold" data-testid={`${testId}-title`}>{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
      {linkText && linkHref && (
        <Link href={linkHref}>
          <span className="text-sm font-medium text-primary inline-flex items-center gap-1 cursor-pointer" data-testid={`${testId}-link`}>
            {linkText} <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      )}
    </Card>
  );
}

function FeaturesSection() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-20">
      <div className="text-center space-y-4 mb-14">
        <h2 className="text-3xl font-bold">Everything You Need to Master AI</h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          From structured courses and copy-paste prompts to a curated tool directory and breaking news — DailySignal covers every angle of your AI journey.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <FeatureCard
          icon={GraduationCap}
          title="Structured AI Courses"
          description="Learn AI from the ground up with structured courses, interactive lessons, quizzes, and certificates. Whether you're a complete beginner or an advanced professional, our courses cover fundamentals, prompt engineering, and real-world AI workflows."
          testId="card-feature-courses"
        />
        <FeatureCard
          icon={Copy}
          title="Prompt Library"
          description="Browse 50+ ready-to-use prompts across writing, development, marketing, data analysis, and more. Each prompt includes detailed instructions, example outputs, and tips for customization — just copy, paste, and get results."
          linkText="Browse Prompts"
          linkHref="/prompts"
          testId="card-feature-prompts"
        />
        <FeatureCard
          icon={Database}
          title="1,400+ Curated AI Tools"
          description="Explore a comprehensive directory of verified AI tools — hand-curated picks plus hundreds from Y Combinator's portfolio, updated daily. Filter by pricing, difficulty, category, and industry to find exactly what you need."
          linkText="Browse Tools"
          linkHref="/tools"
          testId="card-feature-directory"
        />
        <FeatureCard
          icon={Newspaper}
          title="Breaking AI News"
          description="Stay current with a live news feed aggregating stories from Hacker News, TechCrunch, The Verge, WIRED, Ars Technica, and industry-specific sources. Color-coded by source with time-ago timestamps so you always know what's happening in AI."
          testId="card-feature-news"
        />
        <FeatureCard
          icon={Lightbulb}
          title="Personalized Daily Feed"
          description="Get a scrollable feed of tips, strategies, workflows, and insights matched to your industry, goals, and skill level. Every piece of content is actionable — not hype. Bookmark your favorites and dismiss what's not relevant."
          testId="card-feature-feed"
        />
        <FeatureCard
          icon={Target}
          title="Smart Recommendations"
          description="Our recommendation engine analyzes your profile to score and rank tools, courses, and content based on category fit, industry relevance, difficulty match, and your stated goals. The more you use it, the better it gets."
          testId="card-feature-matching"
        />
        <FeatureCard
          icon={Mail}
          title="Email Newsletters"
          description="Choose daily or weekly email digests packed with personalized AI tips, new tool spotlights, and curated strategies. Every email is tailored to your industry and goals — plus browse the full newsletter archive anytime."
          testId="card-feature-email"
        />
        <FeatureCard
          icon={Bookmark}
          title="Bookmarks & Progress Tracking"
          description="Save tools, track your course progress, favorite prompts, and monitor your learning journey. Your personal dashboard shows stats on tools explored, days active, and courses completed — all in one place."
          testId="card-feature-bookmarks"
        />
        <FeatureCard
          icon={FileText}
          title="AI Learning Articles"
          description="Read in-depth articles on AI strategy, prompt engineering, industry applications, and advanced techniques. Written for every skill level — from first-time users to experienced corporate professionals looking to stay ahead."
          linkText="Read Articles"
          linkHref="/articles"
          testId="card-feature-articles"
        />
      </div>
    </section>
  );
}

function UseCaseSection() {
  const useCases = [
    {
      industry: "Marketing & Sales",
      description: "AI tools are revolutionizing marketing workflows — from generating ad copy and optimizing campaigns to scoring leads and personalizing customer journeys. Marketing teams using AI report 20-40% improvements in campaign ROI.",
      tools: "Jasper, Copy.ai, Surfer SEO, Gong, Intercom Fin",
    },
    {
      industry: "Software Development",
      description: "AI coding assistants boost developer productivity by 30-55%. From code generation and automated testing to intelligent debugging and DevOps automation, these tools help engineering teams ship faster with fewer bugs.",
      tools: "Cursor, GitHub Copilot, Replit, Codeium, Devin",
    },
    {
      industry: "Design & Creative",
      description: "AI design tools cut asset production time by 60-80% while maintaining brand consistency. Generate images, edit photos, create presentations, and prototype interfaces in minutes instead of hours.",
      tools: "Midjourney, Runway, Figma AI, Leonardo AI, Beautiful.ai",
    },
    {
      industry: "Content & Media",
      description: "Content teams produce 3-5x more output with AI assistance. From writing and editing to video repurposing and music generation, AI handles the heavy lifting so creators can focus on strategy and storytelling.",
      tools: "Claude, ChatGPT, ElevenLabs, Opus Clip, Suno",
    },
    {
      industry: "Data & Analytics",
      description: "AI analytics tools make data-driven decisions 5x faster. Ask questions in plain English, get automated insights, predict trends, and generate reports — no SQL or data science expertise required.",
      tools: "Tableau AI, Obviously AI, Julius AI",
    },
    {
      industry: "HR & Operations",
      description: "Streamline hiring, onboarding, and operations with AI tools that automate resume screening, schedule interviews, generate reports, and manage knowledge bases across your organization.",
      tools: "Notion AI, Airtable AI, Fireflies.ai, Granola",
    },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 py-20" data-testid="section-use-cases">
      <div className="text-center space-y-4 mb-14">
        <h2 className="text-3xl font-bold">AI Tools for Every Industry</h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Discover how professionals across industries are using AI tools to work smarter, move faster, and achieve better results.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {useCases.map((uc, i) => (
          <Card key={uc.industry} className="p-6 space-y-3" data-testid={`card-usecase-${i}`}>
            <h3 className="text-lg font-semibold" data-testid={`text-usecase-industry-${i}`}>{uc.industry}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{uc.description}</p>
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Popular tools:</span> {uc.tools}
            </p>
          </Card>
        ))}
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    {
      number: 1,
      icon: UserCheck,
      title: "Tell us about you",
      description: "Complete a quick onboarding survey about your industry, goals, and AI experience level.",
    },
    {
      number: 2,
      icon: Lightbulb,
      title: "Get your personalized dashboard",
      description: "Receive a daily feed of tips, tool recommendations, courses, and prompts matched to your profile.",
    },
    {
      number: 3,
      icon: GraduationCap,
      title: "Learn, build, and grow",
      description: "Take courses, use prompt templates, discover tools, track breaking news, and earn certificates as you progress.",
    },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 py-20" data-testid="section-how-it-works">
      <div className="text-center space-y-4 mb-14">
        <h2 className="text-3xl font-bold">How It Works</h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Get started in three simple steps and unlock everything the platform has to offer.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {steps.map((step) => (
          <div key={step.number} className="text-center space-y-4" data-testid={`step-${step.number}`}>
            <div className="relative mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <step.icon className="w-7 h-7 text-white" />
              <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-background border-2 border-indigo-500 dark:border-indigo-400 flex items-center justify-center text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {step.number}
              </span>
            </div>
            <h3 className="text-lg font-semibold">{step.title}</h3>
            <p className="text-muted-foreground leading-relaxed max-w-xs mx-auto">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ToolPreviewCard({ tool }: { tool: Tool }) {
  const pricingColors: Record<string, string> = {
    free: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    freemium: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    paid: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  };

  return (
    <Link href={`/tools/${tool.slug}`}>
      <Card className="p-5 space-y-3 hover-elevate cursor-pointer h-full">
        <div className="flex items-start gap-3">
          <img
            src={tool.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(tool.name)}&size=80&background=6366f1&color=fff&bold=true`}
            alt={tool.name}
            className="w-10 h-10 rounded-md object-cover flex-shrink-0"
          />
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold truncate" data-testid={`text-tool-name-${tool.slug}`}>{tool.name}</h3>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <Badge variant="secondary" className="text-xs">{tool.category}</Badge>
              {tool.pricingType && (
                <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${pricingColors[tool.pricingType] || ""}`}>
                  {tool.pricingType}
                </span>
              )}
            </div>
          </div>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{tool.descriptionShort}</p>
      </Card>
    </Link>
  );
}

function PopularToolsSection() {
  const { data: toolsData, isLoading } = useQuery<{ tools: Tool[]; total: number }>({
    queryKey: ["/api/tools", "featured"],
    queryFn: async () => {
      const res = await fetch("/api/tools?limit=6&featured=true");
      if (!res.ok) throw new Error("Failed to fetch tools");
      return res.json();
    },
  });
  const tools = toolsData?.tools;

  return (
    <section className="max-w-6xl mx-auto px-4 py-20">
      <div className="text-center space-y-4 mb-14">
        <h2 className="text-3xl font-bold">Popular AI Tools</h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Explore the most popular tools trusted by thousands of professionals worldwide.
        </p>
      </div>
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="p-5 space-y-3 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-muted" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-muted rounded w-24" />
                  <div className="h-3 bg-muted rounded w-16" />
                </div>
              </div>
              <div className="h-3 bg-muted rounded w-full" />
              <div className="h-3 bg-muted rounded w-3/4" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tools?.map((tool) => (
            <ToolPreviewCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}
      <div className="text-center mt-10">
        <Link href="/tools">
          <Button variant="outline" size="lg" className="font-semibold" data-testid="button-view-all-tools">
            View All Tools
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </div>
    </section>
  );
}

function NewestYCToolsSection() {
  const { data: ycTools, isLoading } = useQuery<Tool[]>({
    queryKey: ["/api/tools/newest-yc"],
  });

  return (
    <section className="border-t bg-muted/30" data-testid="section-newest-yc">
      <div className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center space-y-4 mb-14">
          <div className="flex items-center justify-center gap-2">
            <Badge variant="secondary" className="text-xs font-medium px-2.5 py-0.5">
              <Rocket className="w-3 h-3 mr-1" />
              Y Combinator
            </Badge>
          </div>
          <h2 className="text-3xl font-bold">Newest from Y Combinator</h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            The latest AI startups backed by Y Combinator, synced daily to keep you ahead of the curve.
          </p>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="p-5 space-y-3 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-muted" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-muted rounded w-24" />
                    <div className="h-3 bg-muted rounded w-16" />
                  </div>
                </div>
                <div className="h-3 bg-muted rounded w-full" />
                <div className="h-3 bg-muted rounded w-3/4" />
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ycTools?.map((tool) => (
              <ToolPreviewCard key={tool.id} tool={tool} />
            ))}
          </div>
        )}
        <div className="text-center mt-10">
          <Link href="/tools?source=yc">
            <Button variant="outline" size="lg" className="font-semibold" data-testid="button-browse-yc-tools">
              Browse All YC Tools
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function PlatformHighlightSection() {
  return (
    <section className="border-t bg-muted/30" data-testid="section-platform-highlights">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-2xl font-bold">Powered by Quality Data</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            Our platform combines hand-curated content with automated data from Y Combinator's company database, multi-source news aggregation, and expert-written educational material.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-orange-500/10 dark:bg-orange-500/20">
              <span className="text-lg font-bold text-orange-500 dark:text-orange-400">YC</span>
            </div>
            <p className="text-sm font-medium">Y Combinator Data</p>
            <p className="text-xs text-muted-foreground">Auto-synced daily</p>
          </div>
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-indigo-500/10 dark:bg-indigo-500/20">
              <Newspaper className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
            </div>
            <p className="text-sm font-medium">Multi-Source News</p>
            <p className="text-xs text-muted-foreground">HN, TechCrunch & more</p>
          </div>
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-purple-500/10 dark:bg-purple-500/20">
              <GraduationCap className="w-5 h-5 text-purple-500 dark:text-purple-400" />
            </div>
            <p className="text-sm font-medium">Expert Courses</p>
            <p className="text-xs text-muted-foreground">Lessons, quizzes & certs</p>
          </div>
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-emerald-500/10 dark:bg-emerald-500/20">
              <Copy className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
            </div>
            <p className="text-sm font-medium">Prompt Templates</p>
            <p className="text-xs text-muted-foreground">Copy, paste & customize</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function FAQSection() {
  const faqs = [
    {
      question: "What is DailySignal.app?",
      answer: "DailySignal.app is an all-in-one AI intelligence platform. It combines a curated directory of 1,400+ AI tools, structured courses with certificates, a ready-to-use prompt library, breaking AI news from 5+ sources, personalized daily tips and strategies, and email newsletters — all tailored to your industry, skill level, and goals.",
    },
    {
      question: "What courses and learning resources are available?",
      answer: "We offer structured courses covering AI Fundamentals, Prompt Engineering, and real-world AI workflows. Each course includes interactive lessons, quizzes to test your knowledge, and certificates upon completion. Whether you're a beginner exploring AI for the first time or an experienced professional refining advanced techniques, there's a course for you.",
    },
    {
      question: "What is the Prompt Library?",
      answer: "The Prompt Library is a collection of 50+ ready-to-use prompt templates across categories like writing, development, marketing, data analysis, SEO, and business strategy. Each prompt includes detailed instructions, example outputs, and customization tips. Just copy, paste into your favorite AI tool, and get professional results immediately.",
    },
    {
      question: "How does DailySignal.app personalize recommendations?",
      answer: "When you sign up, you complete a quick onboarding survey about your industry, job role, AI experience level, and goals. Our recommendation engine then scores and ranks tools, courses, tips, and prompts based on category fit, industry relevance, difficulty match, and your stated interests. Your personalized feed evolves as you interact with it.",
    },
    {
      question: "Is DailySignal.app free to use?",
      answer: "Yes, DailySignal.app offers a free forever plan. You can browse the entire tool directory, take courses, use the prompt library, read breaking AI news, get personalized recommendations, receive email digests, and save your favorites — all at no cost. No credit card required.",
    },
    {
      question: "Where does the breaking AI news come from?",
      answer: "Our news feed aggregates stories from Hacker News, TechCrunch, The Verge, WIRED, Ars Technica, and industry-specific feeds for healthcare and other sectors. Stories are color-coded by source and include time-ago timestamps so you can stay current with the AI landscape in one place.",
    },
    {
      question: "What types of AI tools does DailySignal.app cover?",
      answer: "We cover AI tools across six major categories: Productivity (project management, meeting assistants, automation), Design (image generation, photo editing, UI prototyping), Development (code assistants, testing, DevOps), Marketing (ad optimization, SEO, lead generation), Analytics (data visualization, predictive analytics), and Content (writing, video, music, social media).",
    },
    {
      question: "Can I get AI updates by email?",
      answer: "Yes. Choose between daily or weekly email digests. Each email includes personalized AI tips, new tool spotlights, and actionable strategies tailored to your industry and goals. You can also browse the full newsletter archive on the platform. Change your email frequency or unsubscribe at any time from your profile settings.",
    },
    {
      question: "What is the best AI tool for beginners?",
      answer: "For beginners, we recommend starting with our AI Fundamentals course and exploring tools rated 'beginner' difficulty. Popular beginner-friendly AI tools include ChatGPT and Claude for conversational AI, Canva AI for design, Notion AI for productivity, and Jasper for content creation. Sign up to get personalized beginner recommendations based on your specific industry.",
    },
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <section className="max-w-4xl mx-auto px-4 py-20" data-testid="section-faq">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
      </Helmet>
      <div className="text-center space-y-4 mb-14">
        <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Everything you need to know about DailySignal.app and our AI learning platform.
        </p>
      </div>
      <div className="space-y-4">
        {faqs.map((faq, i) => (
          <Card key={i} className="p-6" data-testid={`faq-item-${i}`}>
            <h3 className="font-semibold text-base mb-2">{faq.question}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t bg-card/50" data-testid="footer">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg">DailySignal.app</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your all-in-one AI learning platform. Courses, prompts, tools, news, and personalized tips to help you master AI at every level.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Learn</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/prompts" className="transition-colors hover:text-foreground" data-testid="link-footer-prompts">Prompt Library</Link></li>
              <li><Link href="/articles" className="transition-colors hover:text-foreground" data-testid="link-footer-articles">AI Articles</Link></li>
              <li><Link href="/auth?mode=register" className="transition-colors hover:text-foreground" data-testid="link-footer-courses">Courses & Certificates</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Explore</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/tools" className="transition-colors hover:text-foreground" data-testid="link-footer-all-tools">All AI Tools</Link></li>
              <li><Link href="/tools/category/Productivity" className="transition-colors hover:text-foreground" data-testid="link-footer-productivity">Productivity Tools</Link></li>
              <li><Link href="/tools/category/Development" className="transition-colors hover:text-foreground" data-testid="link-footer-development">Development Tools</Link></li>
              <li><Link href="/tools/category/Marketing" className="transition-colors hover:text-foreground" data-testid="link-footer-marketing">Marketing Tools</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Platform</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/auth?mode=register" className="transition-colors hover:text-foreground" data-testid="link-footer-signup">Sign Up Free</Link></li>
              <li><Link href="/auth" className="transition-colors hover:text-foreground" data-testid="link-footer-login">Log In</Link></li>
              <li><Link href="/tools" className="transition-colors hover:text-foreground" data-testid="link-footer-browse">Browse Directory</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} DailySignal.app. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            AI tools, courses, prompts & news — updated daily.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "DailySignal.app",
    url: typeof window !== "undefined" ? window.location.origin : "https://dailysignal.app",
    description: "All-in-one AI learning platform with courses, prompt library, curated tools, breaking news, and personalized tips for every industry and skill level.",
    sameAs: [],
  };
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "DailySignal.app",
    url: typeof window !== "undefined" ? window.location.origin : "https://dailysignal.app",
    description: "AI courses, prompt library, curated tools, breaking news, and personalized tips — updated daily.",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${typeof window !== "undefined" ? window.location.origin : "https://dailysignal.app"}/tools?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer" data-testid="link-logo">
              <div className="w-8 h-8 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg hidden sm:block">DailySignal.app</span>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1">
              <Link href="/tools">
                <Button variant="ghost" size="sm" data-testid="link-browse-tools">Tools</Button>
              </Link>
              <Link href="/prompts">
                <Button variant="ghost" size="sm" data-testid="link-browse-prompts">Prompts</Button>
              </Link>
              <Link href="/articles">
                <Button variant="ghost" size="sm" data-testid="link-browse-articles">Articles</Button>
              </Link>
            </div>
            <Link href="/auth">
              <Button variant="outline" size="sm" data-testid="button-login">Log In</Button>
            </Link>
            <Link href="/auth?mode=register">
              <Button size="sm" data-testid="button-signup-free">Sign Up Free</Button>
            </Link>
          </div>
        </div>
      </nav>
      <div className="pt-16">
        <SEOHead
          title="AI Courses, Prompts, Tools & News — Learn and Master AI | DailySignal.app"
          description="DailySignal.app is your all-in-one AI learning platform. Take structured courses with certificates, browse 50+ ready-to-use prompts, explore 1,400+ curated AI tools, read breaking AI news, and get personalized tips matched to your industry and skill level."
          keywords="AI courses, AI prompts, AI tools, AI news, learn AI, AI productivity, prompt engineering, AI for beginners, AI for business, AI tool directory, AI recommendations, ChatGPT prompts, AI workflow, AI certificates, Y Combinator AI startups, AI learning platform"
          canonicalPath="/"
        />
        <Helmet>
          <script type="application/ld+json">{JSON.stringify(organizationJsonLd)}</script>
          <script type="application/ld+json">{JSON.stringify(websiteJsonLd)}</script>
        </Helmet>
        <HeroSection />
        <StatsBar />
        <FeaturesSection />
        <UseCaseSection />
        <HowItWorksSection />
        <PopularToolsSection />
        <NewestYCToolsSection />
        <PlatformHighlightSection />
        <FAQSection />
        <Footer />
      </div>
    </div>
  );
}
