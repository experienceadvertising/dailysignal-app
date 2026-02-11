import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import type { Tool } from "@shared/schema";
import { Zap, BookOpen, TrendingUp, ArrowRight, Sparkles, Star, Shield, CalendarDays, Users, Database, UserCheck, Lightbulb, Rocket, Target, Mail } from "lucide-react";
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
            {displayCount}+ AI tools updated daily
          </Badge>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight tracking-tight">
            AI Tips, Strategies & Tools
            <span className="block bg-gradient-to-r from-cyan-300 to-white bg-clip-text text-transparent">
              to Make You More Productive
            </span>
          </h1>
          <p className="text-lg md:text-xl text-indigo-100 max-w-2xl mx-auto leading-relaxed">
            Daily AI tips, strategies, and the best tools to make you more productive and efficient. Personalized to your industry, skill level, and goals.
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

function FeatureCard({ icon: Icon, title, description, testId }: { icon: any; title: string; description: string; testId: string }) {
  return (
    <Card className="p-6 space-y-4 hover-elevate" data-testid={testId}>
      <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <h3 className="text-lg font-semibold" data-testid={`${testId}-title`}>{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </Card>
  );
}

function FeaturesSection() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-20">
      <div className="text-center space-y-4 mb-14">
        <h2 className="text-3xl font-bold">AI tips, strategies, and tools for peak productivity</h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Everything you need to work smarter with AI — curated tools, actionable strategies, and personalized guidance to boost your efficiency.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <FeatureCard
          icon={Zap}
          title="Daily AI Tool Discoveries"
          description="Every day, we surface the most impactful new AI tools across productivity, design, development, marketing, analytics, and content creation. Our curated feed ensures you never miss a breakthrough tool that could transform your workflow."
          testId="card-feature-discoveries"
        />
        <FeatureCard
          icon={BookOpen}
          title="Personalized Learning Paths"
          description="Tell us your industry, goals, and experience level, and we'll create a custom learning path. Get tool recommendations, tips, and strategies specifically matched to your professional needs — from beginner-friendly tools to advanced enterprise platforms."
          testId="card-feature-learning"
        />
        <FeatureCard
          icon={TrendingUp}
          title="Industry-Specific Insights"
          description="Whether you work in marketing, healthcare, finance, education, or technology, get curated AI use cases and best practices for your field. See how professionals in your industry are using AI to gain a competitive edge."
          testId="card-feature-insights"
        />
        <FeatureCard
          icon={Target}
          title="Smart Tool Matching"
          description="Our recommendation engine analyzes your profile to score and rank tools based on category fit, industry relevance, difficulty match, and your stated goals. No more guessing — get the right tool for your specific needs."
          testId="card-feature-matching"
        />
        <FeatureCard
          icon={Mail}
          title="Daily & Weekly Email Digests"
          description="Choose daily or weekly email updates packed with personalized AI tips, new tool spotlights, and actionable strategies. Every email is tailored to your industry and goals — never generic, always relevant."
          testId="card-feature-email"
        />
        <FeatureCard
          icon={Database}
          title="1,400+ Verified AI Tools"
          description="Our directory includes hand-curated tools plus hundreds from Y Combinator's portfolio — all verified, categorized, and updated daily. Filter by pricing, difficulty, category, and YC batch to find exactly what you need."
          testId="card-feature-directory"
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

function FAQSection() {
  const faqs = [
    {
      question: "What is DailySignal.app?",
      answer: "DailySignal.app is an AI tools education platform that delivers personalized daily tips, strategies, and tool recommendations. We help professionals discover the best AI tools for their industry, skill level, and goals. Our directory includes 1,400+ curated tools from top companies and Y Combinator startups, updated daily.",
    },
    {
      question: "How does DailySignal.app personalize recommendations?",
      answer: "When you sign up, you complete a quick onboarding survey about your industry, job role, AI experience level, and goals. Our recommendation engine then scores and ranks tools based on category fit, industry relevance, difficulty match, and your stated interests. Your personalized feed evolves as you interact with it.",
    },
    {
      question: "Is DailySignal.app free to use?",
      answer: "Yes, DailySignal.app offers a free forever plan. You can browse our entire tool directory, get personalized recommendations, receive daily or weekly email digests, and save your favorite tools — all at no cost. No credit card required.",
    },
    {
      question: "What types of AI tools does DailySignal.app cover?",
      answer: "We cover AI tools across six major categories: Productivity (project management, meeting assistants, automation), Design (image generation, photo editing, UI prototyping), Development (code assistants, testing, DevOps), Marketing (ad optimization, SEO, lead generation), Analytics (data visualization, predictive analytics), and Content (writing, video, music, social media).",
    },
    {
      question: "Where does DailySignal.app get its tool data?",
      answer: "Our directory combines hand-curated tools selected by our team with data from Y Combinator's company database. YC-backed tools are automatically synced daily, ensuring you always have access to the latest AI startups. Every tool includes category, pricing, difficulty level, and industry tags.",
    },
    {
      question: "How often is the tool directory updated?",
      answer: "Our directory is updated daily. Y Combinator data syncs automatically every 24 hours, and our editorial team regularly adds new hand-curated tools. You can see the sync status and last update time directly on the tools directory page.",
    },
    {
      question: "Can I get AI tool recommendations by email?",
      answer: "Yes. Choose between daily or weekly email digests. Each email includes personalized AI tips, new tool spotlights, and actionable strategies tailored to your industry and goals. You can change your email frequency or unsubscribe at any time from your profile settings.",
    },
    {
      question: "What is the best AI tool for beginners?",
      answer: "For beginners, we recommend starting with tools rated 'beginner' difficulty on DailySignal.app. Popular beginner-friendly AI tools include ChatGPT and Claude for conversational AI, Canva AI for design, Notion AI for productivity, and Jasper for content creation. Sign up to get personalized beginner recommendations based on your specific industry.",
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
          Everything you need to know about DailySignal.app and our AI tools platform.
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
              AI tips, strategies, and tools to make you more productive and efficient. Helping professionals discover and master the best AI tools for their workflow.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Browse Tools</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/tools" className="transition-colors hover:text-foreground" data-testid="link-footer-all-tools">All AI Tools</Link></li>
              <li><Link href="/tools/category/Productivity" className="transition-colors hover:text-foreground" data-testid="link-footer-productivity">Productivity Tools</Link></li>
              <li><Link href="/tools/category/Design" className="transition-colors hover:text-foreground" data-testid="link-footer-design">Design Tools</Link></li>
              <li><Link href="/tools/category/Development" className="transition-colors hover:text-foreground" data-testid="link-footer-development">Development Tools</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">More Categories</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/tools/category/Marketing" className="transition-colors hover:text-foreground" data-testid="link-footer-marketing">Marketing Tools</Link></li>
              <li><Link href="/tools/category/Analytics" className="transition-colors hover:text-foreground" data-testid="link-footer-analytics">Analytics Tools</Link></li>
              <li><Link href="/tools/category/Content" className="transition-colors hover:text-foreground" data-testid="link-footer-content">Content Tools</Link></li>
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
            Powered by Y Combinator data. Updated daily.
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
    description: "AI tips, strategies, and tools to make you more productive and efficient. Personalized recommendations for every industry and skill level.",
    sameAs: [],
  };
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "DailySignal.app",
    url: typeof window !== "undefined" ? window.location.origin : "https://dailysignal.app",
    description: "AI tips, strategies, and tools to make you more productive and efficient. Updated daily.",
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
          <div className="flex items-center gap-3">
            <Link href="/tools">
              <Button variant="ghost" data-testid="link-browse-tools">Browse Tools</Button>
            </Link>
            <Link href="/auth">
              <Button data-testid="button-login">Log In</Button>
            </Link>
          </div>
        </div>
      </nav>
      <div className="pt-16">
        <SEOHead
          title="AI Tips, Strategies & Tools to Make You More Productive"
          description="DailySignal.app delivers daily AI tips, strategies, and the best tools to make you more productive and efficient. Browse 1,400+ curated AI tools, get personalized recommendations matched to your industry and skill level, and master AI-powered workflows."
          keywords="AI tips, AI strategies, AI tools, AI productivity, AI efficiency, best AI tools 2025, AI tool directory, AI recommendations, AI productivity tools, AI workflow automation, daily AI tips, personalized AI tools, AI for business, Y Combinator AI startups, ChatGPT alternatives"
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
        <YCDataSection />
        <FAQSection />
        <Footer />
      </div>
    </div>
  );
}
