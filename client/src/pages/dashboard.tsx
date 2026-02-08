import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Tool, UserProfile } from "@shared/schema";
import { Bookmark, CalendarDays, Compass, Lightbulb, ArrowRight, Sparkles, ExternalLink, MessageSquare, Target } from "lucide-react";
import { Link } from "wouter";
import { ToolCard } from "@/components/tool-card";

const tipsByGoal: Record<string, string[]> = {
  job_effectiveness: [
    "Use AI meeting assistants to auto-generate action items and follow-ups after every meeting.",
    "Set up AI email drafting to respond 3x faster — then personalize before sending.",
    "Try AI-powered project management tools to auto-prioritize your task list each morning.",
    "Use AI presentation tools to create polished slide decks in minutes, not hours.",
    "Automate your weekly reports with AI summarization tools that pull data from your apps.",
    "Try an AI scheduling assistant to eliminate back-and-forth calendar coordination.",
    "Use AI transcription to turn meetings into searchable, actionable notes instantly.",
    "Set up AI-powered document review to catch errors and suggest improvements before sharing.",
  ],
  business_growth: [
    "Use AI chatbots to handle customer inquiries 24/7 without hiring extra support staff.",
    "Try AI-powered ad copy generators to A/B test messaging at scale.",
    "Automate your social media scheduling with AI that picks the best posting times.",
    "Use AI analytics to identify which customer segments are most profitable.",
    "Try AI invoice and bookkeeping tools to save hours on financial admin every week.",
    "Use AI competitive analysis tools to monitor what competitors are doing in real-time.",
    "Set up AI lead scoring to focus your sales team on the highest-potential prospects.",
    "Use AI for automated email sequences that nurture leads while you sleep.",
  ],
  learn_ai: [
    "Start with ChatGPT or Claude to understand conversational AI — try asking it to explain concepts.",
    "Explore AI image generators like Midjourney or DALL-E to see what creative AI can do.",
    "Try an AI code assistant even if you're not a developer — it's a great way to learn programming basics.",
    "Follow AI researchers on social media to stay ahead of the latest breakthroughs.",
    "Experiment with AI voice cloning tools to understand the future of audio content.",
    "Try building a simple AI workflow using no-code automation platforms.",
    "Explore open-source AI models on Hugging Face to see what's possible beyond commercial tools.",
    "Use AI summarization tools to quickly digest long research papers and articles.",
  ],
  explore_career: [
    "Learn prompt engineering — it's one of the most in-demand AI skills right now.",
    "Try building AI-powered prototypes to showcase in job applications and portfolios.",
    "Explore AI certifications from Google, Microsoft, or AWS to boost your credentials.",
    "Use AI resume builders to optimize your CV for applicant tracking systems.",
    "Study how companies in your target industry are adopting AI — it'll give you interview talking points.",
    "Practice using multiple AI tools daily to build genuine fluency employers are looking for.",
    "Explore AI freelancing platforms where you can start earning while building experience.",
    "Follow AI job boards to understand which roles are growing fastest.",
  ],
};

const tipsByIndustry: Record<string, string[]> = {
  Marketing: [
    "Use AI to generate dozens of ad headline variations, then let performance data pick the winner.",
    "Try AI SEO tools to find content gaps your competitors haven't covered yet.",
  ],
  Sales: [
    "Use AI conversation intelligence tools to analyze your best sales calls and replicate what works.",
    "Try AI-powered CRM enrichment to automatically fill in prospect details.",
  ],
  "Software Development": [
    "Use AI pair programming tools — they can write boilerplate code while you focus on architecture.",
    "Try AI code review tools to catch bugs and security issues before they reach production.",
  ],
  Design: [
    "Use AI to generate mood boards and design variations in seconds, then refine your favorites.",
    "Try AI background removal and image editing tools to speed up your design workflow.",
  ],
  Healthcare: [
    "Explore AI documentation tools designed for medical professionals to save hours on paperwork.",
    "Use AI scheduling tools built for healthcare to reduce patient no-shows.",
  ],
  Education: [
    "Use AI to create personalized quiz questions and study materials for different learning levels.",
    "Try AI grading assistants to provide faster, more detailed feedback to students.",
  ],
};

const generalTips = [
  "Combine multiple AI tools for complex workflows — use one for research and another for content creation.",
  "Start with free AI tools to understand your needs before investing in premium options.",
  "Set up AI-powered automations for repetitive tasks like email sorting and data entry.",
  "Leverage AI analytics tools to uncover patterns in your data you might miss manually.",
];

function getPersonalizedTip(profile: UserProfile | null): string {
  const pool: string[] = [];

  if (profile?.primaryGoal && tipsByGoal[profile.primaryGoal]) {
    pool.push(...tipsByGoal[profile.primaryGoal]);
  }

  if (profile?.industry && tipsByIndustry[profile.industry]) {
    pool.push(...tipsByIndustry[profile.industry]);
  }

  if (pool.length === 0) {
    pool.push(...generalTips);
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

const goalLabels: Record<string, string> = {
  job_effectiveness: "Be more effective at work",
  business_growth: "Grow your business",
  learn_ai: "Learn about AI",
  explore_career: "Explore AI careers",
};

const goalSubtitles: Record<string, string> = {
  job_effectiveness: "Tools and tips selected to boost your productivity and streamline your workflow.",
  business_growth: "AI tools handpicked to help you scale, automate, and grow your business.",
  learn_ai: "Curated resources to help you understand and experiment with AI technology.",
  explore_career: "Tools and insights to help you build skills for an AI-focused career.",
};

const interestLabels: Record<string, string> = {
  writing: "Writing & Content",
  coding: "Coding & Development",
  design: "Design & Creative",
  data: "Data & Analytics",
  marketing: "Marketing & SEO",
  productivity: "Productivity & Automation",
  customer_support: "Customer Support",
  research: "Research & Learning",
  video_audio: "Video & Audio",
  business_ops: "Business Operations",
};

interface HNItem {
  title: string;
  link: string;
  pubDate: string;
  comments?: string;
}

function StatCard({ icon: Icon, label, value, loading }: { icon: any; label: string; value: number | string; loading: boolean }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          {loading ? (
            <Skeleton className="h-7 w-12 mt-1" />
          ) : (
            <p className="text-2xl font-bold" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, '-')}`}>{value}</p>
          )}
        </div>
      </div>
    </Card>
  );
}

function HNFeedSection() {
  const { data: hnItems, isLoading } = useQuery<HNItem[]>({
    queryKey: ["/api/hn-feed"],
    queryFn: async () => {
      const res = await fetch("/api/hn-feed");
      if (!res.ok) return [];
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Skeleton className="w-5 h-5" />
          <Skeleton className="h-6 w-48" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-start gap-3">
              <Skeleton className="h-4 w-4 mt-1 flex-shrink-0" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (!hnItems || hnItems.length === 0) return null;

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-orange-500" />
          <h2 className="text-lg font-bold">Trending AI News</h2>
          <Badge variant="secondary" className="text-xs">Live from HN</Badge>
        </div>
        <a href="https://news.ycombinator.com" target="_blank" rel="noopener noreferrer">
          <Button variant="ghost" size="sm" data-testid="link-hn-source">
            Source <ExternalLink className="w-3.5 h-3.5 ml-1" />
          </Button>
        </a>
      </div>
      <div className="space-y-3">
        {hnItems.slice(0, 8).map((item, i) => (
          <div key={i} className="flex items-start gap-3 group" data-testid={`item-hn-${i}`}>
            <span className="text-xs text-muted-foreground mt-1 w-5 text-right flex-shrink-0">{i + 1}.</span>
            <div className="min-w-0 flex-1">
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm leading-relaxed group-hover:text-primary transition-colors line-clamp-2"
                data-testid={`link-hn-item-${i}`}
              >
                {item.title}
              </a>
              <div className="flex items-center gap-3 mt-1">
                {item.comments && (
                  <a
                    href={item.comments}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground hover:text-primary transition-colors"
                    data-testid={`link-hn-discuss-${i}`}
                  >
                    discuss
                  </a>
                )}
                <span className="text-xs text-muted-foreground">
                  {new Date(item.pubDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery<{ bookmarked: number; daysActive: number; toolsExplored: number }>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: featuredTools, isLoading: featuredLoading } = useQuery<Tool[]>({
    queryKey: ["/api/tools/personalized-featured"],
  });

  const { data: recommendedTools, isLoading: recommendedLoading } = useQuery<Tool[]>({
    queryKey: ["/api/tools/recommended"],
  });

  const { data: bookmarkedIds } = useQuery<string[]>({
    queryKey: ["/api/bookmarks"],
  });

  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const tip = getPersonalizedTip(profile ?? null);

  const displayName = user?.firstName || user?.email?.split("@")[0] || "there";

  const subtitle = profile?.primaryGoal && goalSubtitles[profile.primaryGoal]
    ? goalSubtitles[profile.primaryGoal]
    : "Here's what's happening in the AI world today.";

  const interestTags = profile?.interests
    ?.map((i: string) => interestLabels[i])
    .filter(Boolean)
    .slice(0, 3) ?? [];

  const featuredLabel = profile?.interests && profile.interests.length > 0
    ? "Picked for You"
    : "Featured Today";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-welcome">
          Welcome back, {displayName}!
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="text-subtitle">{subtitle}</p>
        {(profile?.primaryGoal || interestTags.length > 0) && (
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            {profile?.primaryGoal && goalLabels[profile.primaryGoal] && (
              <Badge variant="secondary" data-testid="badge-goal">
                <Target className="w-3 h-3 mr-1" />
                {goalLabels[profile.primaryGoal]}
              </Badge>
            )}
            {interestTags.map((tag: string) => (
              <Badge key={tag} variant="outline" data-testid={`badge-interest-${tag}`}>
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Bookmark} label="Bookmarked Tools" value={stats?.bookmarked ?? 0} loading={statsLoading} />
        <StatCard icon={CalendarDays} label="Days Active" value={stats?.daysActive ?? 1} loading={statsLoading} />
        <StatCard icon={Compass} label="Tools Explored" value={stats?.toolsExplored ?? 0} loading={statsLoading} />
      </div>

      <Card className="p-5 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 border-indigo-100 dark:border-indigo-900/30">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-md bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center flex-shrink-0">
            <Lightbulb className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h3 className="font-semibold text-indigo-900 dark:text-indigo-200">AI Tip of the Day</h3>
            <p className="text-sm text-indigo-700 dark:text-indigo-300 mt-1 leading-relaxed" data-testid="text-ai-tip">{tip}</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex items-center justify-between mb-5 gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold" data-testid="text-featured-label">{featuredLabel}</h2>
              </div>
              <Link href="/tools">
                <Button variant="ghost" size="sm" data-testid="link-view-all-tools">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
            {featuredLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="p-5 animate-pulse">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-md bg-muted" />
                      <div className="space-y-2 flex-1"><div className="h-4 bg-muted rounded w-24" /><div className="h-3 bg-muted rounded w-16" /></div>
                    </div>
                    <div className="h-3 bg-muted rounded w-full mt-2" />
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {featuredTools?.slice(0, 4).map((tool) => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    showBookmark
                    isBookmarked={bookmarkedIds?.includes(tool.id) ?? false}
                  />
                ))}
              </div>
            )}
          </div>

          {recommendedTools && recommendedTools.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-5">
                <Compass className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold">Recommended for You</h2>
              </div>
              {recommendedLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="p-5 animate-pulse">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-md bg-muted" />
                        <div className="space-y-2 flex-1"><div className="h-4 bg-muted rounded w-24" /></div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {recommendedTools?.slice(0, 4).map((tool) => (
                    <ToolCard
                      key={tool.id}
                      tool={tool}
                      showBookmark
                      isBookmarked={bookmarkedIds?.includes(tool.id) ?? false}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <HNFeedSection />
        </div>
      </div>
    </div>
  );
}
