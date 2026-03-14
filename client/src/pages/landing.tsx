import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { Tool } from "@shared/schema";
import { useState, useEffect, useRef } from "react";
import {
  Zap, BookOpen, TrendingUp, ArrowRight, Sparkles, Star, Shield,
  CalendarDays, Users, Database, UserCheck, Lightbulb, Rocket, Target,
  Mail, GraduationCap, Copy, Newspaper, FileText, Bookmark,
  ChevronDown, Play, Check, Globe, Brain, Cpu, Layers, MousePointerClick,
  Loader2, Clock,
} from "lucide-react";
import { Link } from "wouter";
import { SEOHead } from "@/components/seo-head";
import { Helmet } from "react-helmet-async";

interface SyncStatus {
  toolCount: number;
  lastSyncAt: string | null;
}

interface PublicStats {
  userCount: number;
  toolCount: number;
}

function useCountUp(target: number, duration = 2000, startOnView = true) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(!startOnView);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!startOnView) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStarted(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [startOnView]);

  useEffect(() => {
    if (!started || target <= 0) return;
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [started, target, duration]);

  return { count, ref };
}

function FloatingOrb({ className }: { className: string }) {
  return (
    <div className={`absolute rounded-full blur-3xl opacity-20 animate-pulse ${className}`} />
  );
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

  const { data: publicStats } = useQuery<PublicStats>({
    queryKey: ["/api/public/stats"],
  });

  const toolCount = syncStatus?.toolCount ?? 0;
  const displayCount = toolCount > 0 ? toolCount.toLocaleString() : "2,000";
  const userCount = publicStats?.userCount ?? 0;

  const phrases = [
    "your industry",
    "your skill level",
    "your goals",
    "your workflow",
  ];
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[phraseIndex];
    let timeout: ReturnType<typeof setTimeout>;

    if (!isDeleting && displayed === current) {
      timeout = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && displayed === "") {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    } else if (isDeleting) {
      timeout = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 30);
    } else {
      timeout = setTimeout(() => setDisplayed(current.slice(0, displayed.length + 1)), 60);
    }

    return () => clearTimeout(timeout);
  }, [displayed, isDeleting, phraseIndex, phrases]);

  return (
    <section className="relative overflow-hidden min-h-[90vh] flex items-center">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-900" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-40" />

      <FloatingOrb className="w-96 h-96 bg-cyan-400 top-10 -left-48 animate-[pulse_4s_ease-in-out_infinite]" />
      <FloatingOrb className="w-80 h-80 bg-purple-400 bottom-10 -right-40 animate-[pulse_5s_ease-in-out_infinite_1s]" />
      <FloatingOrb className="w-64 h-64 bg-indigo-300 top-1/2 left-1/3 animate-[pulse_6s_ease-in-out_infinite_2s]" />

      <div className="relative max-w-6xl mx-auto px-4 py-24 md:py-32 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-2 text-sm text-white" data-testid="badge-tool-count">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
              </span>
              {displayCount}+ AI tools updated daily
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-[1.1] tracking-tight">
              Your AI dashboard,
              <br />
              personalized to{" "}
              <span className="relative">
                <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                  {displayed}
                </span>
                <span className="animate-[blink_1s_step-end_infinite] text-cyan-300">|</span>
              </span>
            </h1>

            <p className="text-lg md:text-xl text-indigo-100/90 max-w-xl leading-relaxed" data-testid="text-hero-subtitle">
              Get daily AI tips, tool recommendations, and strategies — all matched to your industry and skill level. Free forever.
            </p>

            <div className="flex flex-col sm:flex-row items-start gap-4">
              <Link href="/auth?mode=register">
                <Button size="lg" className="bg-white text-indigo-700 hover:bg-white/90 font-semibold text-base px-8 h-12 shadow-lg shadow-indigo-900/30 group" data-testid="button-start-learning">
                  Get Your Free Dashboard
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/tools">
                <Button size="lg" variant="outline" className="text-white border-white/30 hover:bg-white/10 backdrop-blur-sm font-semibold text-base px-8 h-12" data-testid="button-browse-tools-hero">
                  Browse Tools
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-6 text-sm text-indigo-200/80 flex-wrap">
              <span className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-400" /> Free forever
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-400" /> No credit card
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-400" /> Updated daily
              </span>
              {userCount > 0 && (
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-400" /> {userCount.toLocaleString()}+ users
                </span>
              )}
            </div>
          </div>

          <div className="hidden lg:grid grid-cols-2 gap-4">
            {[
              { icon: GraduationCap, label: "AI Courses", sublabel: "3 courses + certificates", color: "from-purple-500/20 to-purple-600/10", iconColor: "text-purple-300" },
              { icon: Copy, label: "Prompt Library", sublabel: "50+ ready-to-use", color: "from-emerald-500/20 to-emerald-600/10", iconColor: "text-emerald-300" },
              { icon: Database, label: "Tool Directory", sublabel: `${displayCount}+ curated tools`, color: "from-cyan-500/20 to-cyan-600/10", iconColor: "text-cyan-300" },
              { icon: Newspaper, label: "AI News", sublabel: "10+ live sources", color: "from-amber-500/20 to-amber-600/10", iconColor: "text-amber-300" },
            ].map((item, i) => (
              <div
                key={item.label}
                className={`bg-gradient-to-br ${item.color} backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-3 transition-all duration-500 hover:border-white/25 hover:scale-105`}
                style={{ animationDelay: `${i * 150}ms` }}
                data-testid={`hero-card-${i}`}
              >
                <item.icon className={`w-8 h-8 ${item.iconColor}`} />
                <div>
                  <p className="font-semibold text-white text-sm">{item.label}</p>
                  <p className="text-xs text-indigo-200/70">{item.sublabel}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-bounce hidden md:block">
        <ChevronDown className="w-6 h-6 text-white/40" />
      </div>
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
  const toolTarget = toolCount > 0 ? toolCount : 2000;
  const tools = useCountUp(toolTarget, 2500);
  const courses = useCountUp(3, 1000);
  const prompts = useCountUp(54, 2000);
  const sources = useCountUp(10, 1500);

  return (
    <section className="relative -mt-16 z-10 max-w-5xl mx-auto px-4" data-testid="section-stats-bar">
      <div className="bg-card border rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/20">
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-border">
          {[
            { ref: tools.ref, count: tools.count, suffix: "+", label: "AI Tools", icon: Database, color: "text-indigo-500 dark:text-indigo-400" },
            { ref: courses.ref, count: courses.count, suffix: "", label: "Courses + Certs", icon: GraduationCap, color: "text-purple-500 dark:text-purple-400" },
            { ref: prompts.ref, count: prompts.count, suffix: "+", label: "Prompt Templates", icon: Copy, color: "text-emerald-500 dark:text-emerald-400" },
            { ref: sources.ref, count: sources.count, suffix: "+", label: "News Sources", icon: Newspaper, color: "text-orange-500 dark:text-orange-400" },
          ].map((stat) => (
            <div key={stat.label} ref={stat.ref} className="flex flex-col items-center gap-1.5 py-8 px-4" data-testid={`stat-${stat.label.toLowerCase().replace(/\s/g, "-")}`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <span className="text-3xl font-bold tabular-nums">
                {stat.count > 0 ? stat.count.toLocaleString() : "—"}{stat.count > 0 ? stat.suffix : ""}
              </span>
              <span className="text-xs text-muted-foreground text-center">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    { number: 1, icon: UserCheck, title: "Tell us about you", description: "Quick 2-minute survey about your industry, goals, and AI experience level.", color: "from-indigo-500 to-purple-600" },
    { number: 2, icon: Sparkles, title: "Get your personalized dashboard", description: "Receive daily tips, tool recommendations, courses, and prompts matched to your profile.", color: "from-purple-500 to-pink-600" },
    { number: 3, icon: Rocket, title: "Learn, build, and grow", description: "Take courses, use prompts, discover tools, track news, and earn certificates as you progress.", color: "from-pink-500 to-rose-600" },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 py-20" data-testid="section-how-it-works">
      <div className="text-center space-y-4 mb-16">
        <Badge variant="secondary" className="text-xs px-3 py-1">
          <MousePointerClick className="w-3 h-3 mr-1.5" />
          Quick Start
        </Badge>
        <h2 className="text-3xl md:text-4xl font-bold" data-testid="heading-how-it-works">Up and Running in 60 Seconds</h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Three simple steps to unlock everything the platform offers.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
        <div className="hidden md:block absolute top-12 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-indigo-200 via-purple-200 to-pink-200 dark:from-indigo-800 dark:via-purple-800 dark:to-pink-800" />
        {steps.map((step) => (
          <div key={step.number} className="relative text-center space-y-5" data-testid={`step-${step.number}`}>
            <div className="relative mx-auto w-20 h-20">
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${step.color} opacity-20 blur-xl`} />
              <div className={`relative w-20 h-20 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg`}>
                <step.icon className="w-8 h-8 text-white" />
              </div>
              <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-background border-2 border-primary flex items-center justify-center text-xs font-bold text-primary shadow-sm">
                {step.number}
              </span>
            </div>
            <h3 className="text-lg font-semibold">{step.title}</h3>
            <p className="text-muted-foreground leading-relaxed max-w-xs mx-auto text-sm">{step.description}</p>
          </div>
        ))}
      </div>
      <div className="text-center mt-14">
        <Link href="/auth?mode=register">
          <Button size="lg" className="font-semibold group" data-testid="button-cta-how-it-works">
            Get Your Free Dashboard
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    {
      icon: BookOpen,
      title: "Learn",
      subtitle: "Courses, Articles & Certificates",
      description: "Structured AI courses with quizzes, certificates on completion, and in-depth articles. From fundamentals to advanced prompt engineering — grow at your pace.",
      items: ["3 structured courses with certificates", "In-depth AI learning articles", "Beginner to advanced tracks"],
      accent: "from-purple-500 to-indigo-600",
      link: "/articles",
      linkText: "Read Articles",
    },
    {
      icon: Zap,
      title: "Build",
      subtitle: "Prompts, Tools & Recommendations",
      description: "50+ ready-to-use prompt templates plus a curated directory of AI tools filtered by category, pricing, and difficulty. Smart recommendations matched to your profile.",
      items: ["50+ copy-paste prompt templates", `${2000}+ curated AI tools`, "Personalized recommendations"],
      accent: "from-emerald-500 to-teal-600",
      link: "/tools",
      linkText: "Browse Tools",
    },
    {
      icon: TrendingUp,
      title: "Stay Current",
      subtitle: "News, Feed & Newsletters",
      description: "Breaking AI news from 10+ sources, a personalized daily feed of tips and strategies, and email digests — so you never fall behind.",
      items: ["10+ live news sources", "Daily personalized tips & strategies", "Email digests (daily or weekly)"],
      accent: "from-amber-500 to-orange-600",
      link: "/prompts",
      linkText: "Browse Prompts",
    },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 pt-24 pb-20" data-testid="section-features">
      <div className="text-center space-y-4 mb-16">
        <Badge variant="secondary" className="text-xs px-3 py-1">
          <Layers className="w-3 h-3 mr-1.5" />
          Platform Features
        </Badge>
        <h2 className="text-3xl md:text-4xl font-bold" data-testid="heading-features">Everything You Need to Master AI</h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          From structured courses to a curated tool directory and breaking news — DailySignal covers every angle of your AI journey.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {features.map((feature) => (
          <Card key={feature.title} className="group p-8 space-y-5 hover-elevate border-transparent hover:border-primary/20 transition-all duration-300" data-testid={`card-feature-${feature.title.toLowerCase()}`}>
            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.accent} flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
              <feature.icon className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold">{feature.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{feature.subtitle}</p>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
            <ul className="space-y-2">
              {feature.items.map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            {feature.link && (
              <Link href={feature.link}>
                <span className="text-sm font-medium text-primary inline-flex items-center gap-1 cursor-pointer group-hover:gap-2 transition-all" data-testid={`link-feature-${feature.title.toLowerCase()}`}>
                  {feature.linkText} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            )}
          </Card>
        ))}
      </div>
      <div className="text-center mt-14">
        <Link href="/auth?mode=register">
          <Button size="lg" variant="outline" className="font-semibold group" data-testid="button-cta-features">
            Start Free — No Credit Card
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
      </div>
    </section>
  );
}

function UseCaseSection() {
  const useCases = [
    { industry: "Marketing & Sales", icon: TrendingUp, stat: "20-40%", statLabel: "better campaign ROI", tools: "Jasper, Copy.ai, Surfer SEO, Gong", color: "from-rose-500 to-orange-500" },
    { industry: "Software Dev", icon: Cpu, stat: "30-55%", statLabel: "productivity boost", tools: "Cursor, GitHub Copilot, Replit, Codeium", color: "from-indigo-500 to-blue-500" },
    { industry: "Design & Creative", icon: Layers, stat: "60-80%", statLabel: "faster asset creation", tools: "Midjourney, Runway, Figma AI, Leonardo AI", color: "from-purple-500 to-pink-500" },
    { industry: "Content & Media", icon: FileText, stat: "3-5x", statLabel: "more content output", tools: "Claude, ChatGPT, ElevenLabs, Opus Clip", color: "from-emerald-500 to-teal-500" },
    { industry: "Data & Analytics", icon: Brain, stat: "5x", statLabel: "faster decisions", tools: "Tableau AI, Obviously AI, Julius AI", color: "from-cyan-500 to-blue-500" },
    { industry: "HR & Operations", icon: Users, stat: "70%", statLabel: "time saved on screening", tools: "Notion AI, Airtable AI, Fireflies.ai", color: "from-amber-500 to-yellow-500" },
  ];

  return (
    <section className="bg-muted/40 border-y" data-testid="section-use-cases">
      <div className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center space-y-4 mb-16">
          <Badge variant="secondary" className="text-xs px-3 py-1">
            <Globe className="w-3 h-3 mr-1.5" />
            Industry Impact
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold" data-testid="heading-use-cases">AI Tools for Every Industry</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Discover how professionals are using AI to work smarter, move faster, and achieve measurably better results.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {useCases.map((uc, i) => (
            <Card key={uc.industry} className="group p-6 space-y-4 hover-elevate overflow-hidden relative" data-testid={`card-usecase-${i}`}>
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${uc.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${uc.color} flex items-center justify-center`}>
                  <uc.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold" data-testid={`text-usecase-industry-${i}`}>{uc.industry}</h3>
              </div>
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-bold bg-gradient-to-r ${uc.color} bg-clip-text text-transparent`}>{uc.stat}</span>
                <span className="text-sm text-muted-foreground">{uc.statLabel}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground/80">Popular tools:</span> {uc.tools}
              </p>
            </Card>
          ))}
        </div>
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
      <Card className="p-5 space-y-3 hover-elevate cursor-pointer h-full group">
        <div className="flex items-start gap-3">
          <img
            src={tool.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(tool.name)}&size=80&background=6366f1&color=fff&bold=true`}
            alt={tool.name}
            className="w-10 h-10 rounded-lg object-cover flex-shrink-0 transition-transform group-hover:scale-110"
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
    <section className="bg-muted/40 border-y">
      <div className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center space-y-4 mb-14">
          <Badge variant="secondary" className="text-xs px-3 py-1">
            <Star className="w-3 h-3 mr-1.5" />
            Featured
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold" data-testid="heading-popular-tools">Popular AI Tools</h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Explore the most popular tools trusted by professionals worldwide.
          </p>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="p-5 space-y-3 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted" />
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
            <Button variant="outline" size="lg" className="font-semibold group" data-testid="button-view-all-tools">
              View All Tools
              <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function NewestYCToolsSection() {
  const { data: ycTools, isLoading } = useQuery<Tool[]>({
    queryKey: ["/api/tools/newest-yc"],
  });

  return (
    <section className="max-w-6xl mx-auto px-4 py-20" data-testid="section-newest-yc">
      <div className="text-center space-y-4 mb-14">
        <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400 text-xs px-3 py-1">
          <Rocket className="w-3 h-3 mr-1.5" />
          Y Combinator
        </Badge>
        <h2 className="text-3xl md:text-4xl font-bold" data-testid="heading-yc-tools">Newest from Y Combinator</h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          The latest AI startups backed by YC, synced daily to keep you ahead of the curve.
        </p>
      </div>
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="p-5 space-y-3 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-muted" />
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
          <Button variant="outline" size="lg" className="font-semibold group" data-testid="button-browse-yc-tools">
            Browse All YC Tools
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
      </div>
    </section>
  );
}

function PricingSection() {
  return (
    <section className="bg-muted/40 border-y" data-testid="section-pricing">
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="text-center space-y-4 mb-14">
          <Badge variant="secondary" className="text-xs px-3 py-1">
            <Shield className="w-3 h-3 mr-1.5" />
            Pricing
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold" data-testid="heading-pricing">Always Free. No Catch.</h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Full access to every feature. No credit card required, no trial limits, no hidden fees.
          </p>
        </div>
        <Card className="max-w-md mx-auto p-8 space-y-6 border-primary/30 shadow-lg relative overflow-hidden" data-testid="card-pricing-free">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
          <div className="text-center space-y-2">
            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
              <Check className="w-3 h-3 mr-1" /> Free Forever
            </Badge>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-5xl font-bold">$0</span>
              <span className="text-muted-foreground">/month</span>
            </div>
            <p className="text-sm text-muted-foreground">Everything included, forever</p>
          </div>
          <ul className="space-y-3">
            {[
              "AI courses with certificates",
              "50+ prompt templates",
              "Full AI tool directory",
              "Breaking news from 10+ sources",
              "Personalized daily tips & feed",
              "Smart tool recommendations",
              "Email digests (daily or weekly)",
              "Bookmarks & progress tracking",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm">
                <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Link href="/auth?mode=register" className="block">
            <Button size="lg" className="w-full font-semibold group" data-testid="button-pricing-signup">
              Get Started Free
              <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
          <p className="text-xs text-center text-muted-foreground">No credit card required</p>
        </Card>
      </div>
    </section>
  );
}

function NewsletterCapture() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const subscribe = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password: crypto.randomUUID().slice(0, 16),
          firstName: "Subscriber",
          lastName: "",
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        if (data.message?.includes("already")) {
          setSubmitted(true);
          return;
        }
        throw new Error(data.message || "Failed to subscribe");
      }
      return res.json();
    },
    onSuccess: () => setSubmitted(true),
  });

  return (
    <section className="max-w-4xl mx-auto px-4 py-16" data-testid="section-newsletter">
      <Card className="p-8 md:p-12 text-center space-y-6 border-primary/10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 mx-auto">
          <Mail className="w-7 h-7 text-white" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-bold" data-testid="heading-newsletter">Get the Weekly AI Digest</h3>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Top AI tips, new tool spotlights, and actionable strategies — delivered to your inbox every week. Free, no spam.
          </p>
        </div>
        {submitted ? (
          <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium" data-testid="text-newsletter-success">
            <Check className="w-5 h-5" />
            You're in! Check your inbox.
          </div>
        ) : (
          <form
            onSubmit={(e) => { e.preventDefault(); if (email) subscribe.mutate(); }}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="flex-1 min-w-0 rounded-lg border border-input bg-background px-4 py-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              data-testid="input-newsletter-email"
            />
            <Button type="submit" size="lg" disabled={subscribe.isPending} className="font-semibold whitespace-nowrap" data-testid="button-newsletter-subscribe">
              {subscribe.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Subscribe Free
            </Button>
          </form>
        )}
        {subscribe.isError && (
          <p className="text-sm text-destructive">{(subscribe.error as Error).message}</p>
        )}
      </Card>
    </section>
  );
}

function SocialProofSection() {
  const { data: publicStats } = useQuery<PublicStats>({
    queryKey: ["/api/public/stats"],
  });

  const { data: syncStatus } = useQuery<SyncStatus>({
    queryKey: ["/api/sync/status"],
    queryFn: async () => {
      const res = await fetch("/api/sync/status");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const lastSync = syncStatus?.lastSyncAt ? new Date(syncStatus.lastSyncAt) : null;
  const timeSince = lastSync ? getTimeSince(lastSync) : "today";

  return (
    <section className="max-w-6xl mx-auto px-4 py-12" data-testid="section-social-proof">
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm text-muted-foreground">
        {(publicStats?.userCount ?? 0) > 0 && (
          <span className="flex items-center gap-2" data-testid="text-user-count">
            <Users className="w-4 h-4 text-primary" />
            <strong className="text-foreground">{publicStats!.userCount.toLocaleString()}</strong> professionals signed up
          </span>
        )}
        <span className="flex items-center gap-2" data-testid="text-freshness">
          <Clock className="w-4 h-4 text-primary" />
          Tools updated <strong className="text-foreground">{timeSince}</strong>
        </span>
        <span className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary" />
          <strong className="text-foreground">100% free</strong> — no credit card
        </span>
        <span className="flex items-center gap-2">
          <Newspaper className="w-4 h-4 text-primary" />
          <strong className="text-foreground">10+</strong> live news sources
        </span>
      </div>
    </section>
  );
}

function getTimeSince(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "yesterday";
  return `${diffDays} days ago`;
}

function CTASection() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800" />
      <FloatingOrb className="w-72 h-72 bg-cyan-400 -top-20 -right-20" />
      <FloatingOrb className="w-56 h-56 bg-purple-400 -bottom-10 -left-10" />
      <div className="relative max-w-4xl mx-auto px-4 py-20 text-center space-y-8">
        <h2 className="text-3xl md:text-4xl font-bold text-white" data-testid="heading-cta">
          Ready to transform how you use AI?
        </h2>
        <p className="text-lg text-indigo-100/90 max-w-2xl mx-auto">
          Join professionals who rely on DailySignal to stay ahead. Courses, tools, prompts, and news — all personalized, all free.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/auth?mode=register">
            <Button size="lg" className="bg-white text-indigo-700 hover:bg-white/90 font-semibold text-base px-10 h-12 shadow-lg shadow-indigo-900/30 group" data-testid="button-cta-signup">
              Get Your Free Dashboard
              <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
          <Link href="/tools">
            <Button size="lg" variant="outline" className="text-white border-white/30 hover:bg-white/10 font-semibold text-base px-10 h-12" data-testid="button-cta-explore">
              Browse Tools
            </Button>
          </Link>
        </div>
        <p className="text-sm text-indigo-200/60">Free forever. No credit card required.</p>
      </div>
    </section>
  );
}

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: "What is DailySignal.app?",
      answer: "DailySignal.app is an all-in-one AI intelligence platform. It combines a curated directory of AI tools, structured courses with certificates, a ready-to-use prompt library, breaking AI news from 10+ sources, personalized daily tips and strategies, and email newsletters — all tailored to your industry, skill level, and goals.",
    },
    {
      question: "What courses and learning resources are available?",
      answer: "We offer structured courses covering AI Fundamentals, Prompt Engineering, and real-world AI workflows. Each course includes interactive lessons, quizzes to test your knowledge, and certificates upon completion. Whether you're a beginner or an experienced professional, there's a course for you.",
    },
    {
      question: "What is the Prompt Library?",
      answer: "A collection of 50+ ready-to-use prompt templates across writing, development, marketing, data analysis, SEO, and business strategy. Each includes instructions, example outputs, and customization tips. Copy, paste, and get professional results immediately.",
    },
    {
      question: "How does personalization work?",
      answer: "When you sign up, you complete a quick survey about your industry, job role, AI experience, and goals. Our engine then scores and ranks tools, courses, tips, and prompts based on category fit, industry relevance, difficulty match, and your stated interests.",
    },
    {
      question: "Is it really free?",
      answer: "Yes. Browse the entire tool directory, take courses, use the prompt library, read breaking AI news, get personalized recommendations, receive email digests, and save your favorites — all at no cost. No credit card required. No hidden fees, no trial period.",
    },
    {
      question: "Where does the AI news come from?",
      answer: "Our news feed aggregates from Hacker News, TechCrunch, The Verge, WIRED, Ars Technica, Healthcare IT News, MarTech, Finextra, EdSurge, and Artificial Lawyer. Stories are color-coded by source with real-time timestamps.",
    },
    {
      question: "What types of AI tools are covered?",
      answer: "Productivity, Design, Development, Marketing, Analytics, and Content tools. From code assistants and image generators to meeting transcribers and ad optimizers — we cover every major AI category.",
    },
    {
      question: "Can I get updates by email?",
      answer: "Yes. Choose daily or weekly digests with personalized tips, new tool spotlights, and actionable strategies. Change frequency or unsubscribe anytime from your profile settings.",
    },
    {
      question: "What's best for beginners?",
      answer: "Start with our AI Fundamentals course, then explore beginner-difficulty tools like ChatGPT, Claude, Canva AI, and Notion AI. Sign up to get personalized beginner recommendations for your specific industry.",
    },
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <section className="max-w-3xl mx-auto px-4 py-20" data-testid="section-faq">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
      </Helmet>
      <div className="text-center space-y-4 mb-14">
        <h2 className="text-3xl md:text-4xl font-bold" data-testid="heading-faq">Frequently Asked Questions</h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Everything you need to know about DailySignal.app.
        </p>
      </div>
      <div className="space-y-3">
        {faqs.map((faq, i) => (
          <div
            key={i}
            className="border rounded-xl overflow-hidden transition-colors hover:border-primary/30"
            data-testid={`faq-item-${i}`}
          >
            <button
              className="w-full flex items-center justify-between p-5 text-left"
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              data-testid={`faq-toggle-${i}`}
            >
              <span className="font-semibold text-sm pr-4">{faq.question}</span>
              <ChevronDown className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform duration-200 ${openIndex === i ? "rotate-180" : ""}`} />
            </button>
            <div className={`overflow-hidden transition-all duration-300 ${openIndex === i ? "max-h-96 pb-5" : "max-h-0"}`}>
              <p className="text-sm text-muted-foreground leading-relaxed px-5">{faq.answer}</p>
            </div>
          </div>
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
              <li><Link href="/about" className="transition-colors hover:text-foreground" data-testid="link-footer-about">About</Link></li>
              <li><Link href="/contact" className="transition-colors hover:text-foreground" data-testid="link-footer-contact">Contact</Link></li>
              <li><Link href="/privacy" className="transition-colors hover:text-foreground" data-testid="link-footer-privacy">Privacy Policy</Link></li>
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
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:rounded-md" data-testid="link-skip-nav">
        Skip to main content
      </a>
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
              <Link href="/auth?mode=register">
                <Button variant="ghost" size="sm" data-testid="link-browse-courses">Courses</Button>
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
      <main id="main-content" className="pt-16">
        <SEOHead
          title="AI Tips, Tools & Strategies | DailySignal.app"
          description="Free AI courses, 50+ prompts, 1,482 AI tools, and daily news. Personalized tips matched to your skill level."
          keywords="AI courses, AI prompts, AI tools, AI news, learn AI, AI productivity, prompt engineering, AI for beginners, AI for business, AI tool directory, AI recommendations, ChatGPT prompts, AI workflow, AI certificates, Y Combinator AI startups, AI learning platform"
          ogImage="/images/og-home.png"
          canonicalPath="/"
        />
        <Helmet>
          <script type="application/ld+json">{JSON.stringify(organizationJsonLd)}</script>
          <script type="application/ld+json">{JSON.stringify(websiteJsonLd)}</script>
        </Helmet>
        <HeroSection />
        <StatsBar />
        <SocialProofSection />
        <HowItWorksSection />
        <FeaturesSection />
        <UseCaseSection />
        <PopularToolsSection />
        <NewestYCToolsSection />
        <PricingSection />
        <NewsletterCapture />
        <CTASection />
        <FAQSection />
        <Footer />
      </main>
    </div>
  );
}
