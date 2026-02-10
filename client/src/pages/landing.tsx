import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import type { Tool } from "@shared/schema";
import { Zap, BookOpen, TrendingUp, ArrowRight, Sparkles, Star, Shield, CalendarDays, Users, Database, UserCheck, Lightbulb, Rocket } from "lucide-react";
import { Link } from "wouter";
import { SEOHead } from "@/components/seo-head";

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
            {displayCount}+ AI tools updated daily
          </Badge>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight tracking-tight">
            Daily AI Tips
            <span className="block bg-gradient-to-r from-cyan-300 to-white bg-clip-text text-transparent">
              and Tools
            </span>
          </h1>
          <p className="text-lg md:text-xl text-indigo-100 max-w-2xl mx-auto leading-relaxed">
            Constantly giving you personalized tips and recommending the best AI tools for your workflow. Tailored to your industry, skill level, and goals.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <a href="/api/login">
              <Button size="lg" className="bg-white text-indigo-700 border-white/80 font-semibold text-base px-8 min-h-12" data-testid="button-start-learning">
                Start Learning Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </a>
            <Link href="/tools">
              <Button size="lg" variant="outline" className="text-white border-white/30 bg-white/10 backdrop-blur-sm font-semibold text-base px-8 min-h-12" data-testid="button-browse-tools-hero">
                Browse Tools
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
              <CalendarDays className="w-4 h-4" /> Updated daily from Y Combinator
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="flex flex-col items-center gap-2" data-testid="stat-total-tools">
            <Database className="w-6 h-6 text-indigo-500 dark:text-indigo-400" />
            <span className="text-3xl font-bold">{toolCount > 0 ? toolCount : "--"}</span>
            <span className="text-sm text-muted-foreground">Total AI Tools</span>
          </div>
          <div className="flex flex-col items-center gap-2" data-testid="stat-yc-backed">
            <Users className="w-6 h-6 text-orange-500 dark:text-orange-400" />
            <span className="text-3xl font-bold">Powered by YC</span>
            <span className="text-sm text-muted-foreground">YC-Backed Companies</span>
          </div>
          <div className="flex flex-col items-center gap-2" data-testid="stat-updated-daily">
            <CalendarDays className="w-6 h-6 text-emerald-500 dark:text-emerald-400" />
            <span className="text-3xl font-bold">Daily</span>
            <span className="text-sm text-muted-foreground">Updated Automatically</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <Card className="p-6 space-y-4 hover-elevate">
      <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </Card>
  );
}

function FeaturesSection() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-20">
      <div className="text-center space-y-4 mb-14">
        <h2 className="text-3xl font-bold">Everything you need to master AI</h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Curated tools, personalized insights, and expert guidance to supercharge your workflow.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <FeatureCard
          icon={Zap}
          title="Daily AI Discoveries"
          description="Get a curated selection of the latest AI tools delivered to your inbox every morning, matched to your industry and skill level."
        />
        <FeatureCard
          icon={BookOpen}
          title="Personalized Learning"
          description="Receive tool recommendations based on your role, experience level, and interests. Never miss a tool that could transform your work."
        />
        <FeatureCard
          icon={TrendingUp}
          title="Industry Insights"
          description="Stay on top of AI trends in your field with curated use cases, best practices, and real-world success stories from peers."
        />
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
      description: "Complete a quick survey about your industry, goals, and AI experience level.",
    },
    {
      number: 2,
      icon: Lightbulb,
      title: "Get personalized tips",
      description: "Receive a daily feed of AI tips, strategies, and tool recommendations matched to your profile.",
    },
    {
      number: 3,
      icon: Rocket,
      title: "Level up with AI",
      description: "Master new tools, follow step-by-step workflows, and track your progress.",
    },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 py-20" data-testid="section-how-it-works">
      <div className="text-center space-y-4 mb-14">
        <h2 className="text-3xl font-bold">How It Works</h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Get started in three simple steps and unlock AI-powered productivity.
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

function YCDataSection() {
  return (
    <section className="border-t bg-muted/30" data-testid="section-yc-data">
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-md bg-orange-500/10 dark:bg-orange-500/20">
          <span className="text-2xl font-bold text-orange-500 dark:text-orange-400">YC</span>
        </div>
        <h2 className="text-2xl font-bold">Backed by Y Combinator Data</h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
          Our tool directory is powered by Y Combinator's company database, automatically synced daily to bring you the latest AI startups and tools.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
          <Badge variant="secondary" className="text-xs">
            <Database className="w-3 h-3 mr-1" />
            Auto-synced
          </Badge>
          <Badge variant="secondary" className="text-xs">
            <CalendarDays className="w-3 h-3 mr-1" />
            Updated daily
          </Badge>
          <Badge variant="secondary" className="text-xs">
            <Shield className="w-3 h-3 mr-1" />
            Verified sources
          </Badge>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t bg-card/50">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg">AI Tips, Strategies, and Tools</span>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} AI Tips, Strategies, and Tools. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer" data-testid="link-logo">
              <div className="w-8 h-8 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg hidden sm:block">AI Tips, Strategies, and Tools</span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/tools">
              <Button variant="ghost" data-testid="link-browse-tools">Browse Tools</Button>
            </Link>
            <a href="/api/login">
              <Button data-testid="button-login">Log In</Button>
            </a>
          </div>
        </div>
      </nav>
      <div className="pt-16">
        <SEOHead
          title="Discover & Master AI Tools - Personalized Recommendations"
          description="Your personalized AI education platform. Discover 2000+ curated AI tools backed by Y Combinator, get expert recommendations tailored to your industry, and stay ahead with personalized tips and weekly updates."
          keywords="AI tools, best AI tools, AI tool directory, AI software, Y Combinator AI tools, AI recommendations, AI education platform"
          canonicalPath="/"
        />
        <HeroSection />
        <StatsBar />
        <FeaturesSection />
        <HowItWorksSection />
        <PopularToolsSection />
        <YCDataSection />
        <Footer />
      </div>
    </div>
  );
}
