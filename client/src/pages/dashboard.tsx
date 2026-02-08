import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Tool } from "@shared/schema";
import { Bookmark, CalendarDays, Compass, Lightbulb, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { ToolCard } from "@/components/tool-card";

const aiTips = [
  "Try using AI writing assistants for first drafts, then edit for your voice and tone.",
  "Combine multiple AI tools for complex workflows \u2014 use one for research and another for content creation.",
  "Start with free AI tools to understand your needs before investing in premium options.",
  "Use AI image generators to create unique visuals for presentations and social media.",
  "Set up AI-powered automations for repetitive tasks like email sorting and data entry.",
  "Experiment with AI code assistants to speed up development, even if you're not a developer.",
  "Use AI transcription tools to turn meetings into searchable, actionable notes.",
  "Leverage AI analytics tools to uncover patterns in your data you might miss manually.",
];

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

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery<{ bookmarked: number; daysActive: number; toolsExplored: number }>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: featuredData, isLoading: featuredLoading } = useQuery<{ tools: Tool[]; total: number }>({
    queryKey: ["/api/tools", "featured-dashboard"],
    queryFn: async () => {
      const res = await fetch("/api/tools?limit=8&featured=true");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });
  const featuredTools = featuredData?.tools;

  const { data: recommendedTools, isLoading: recommendedLoading } = useQuery<Tool[]>({
    queryKey: ["/api/tools/recommended"],
  });

  const { data: bookmarkedIds } = useQuery<string[]>({
    queryKey: ["/api/bookmarks"],
  });

  const tip = aiTips[Math.floor(Math.random() * aiTips.length)];

  const displayName = user?.firstName || user?.email?.split("@")[0] || "there";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-welcome">
          Welcome back, {displayName}!
        </h1>
        <p className="text-muted-foreground mt-1">Here's what's happening in the AI world today.</p>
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

      <div>
        <div className="flex items-center justify-between mb-5 gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold">Featured Today</h2>
          </div>
          <Link href="/tools">
            <Button variant="ghost" size="sm" data-testid="link-view-all-tools">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
        {featuredLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredTools?.map((tool) => (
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedTools?.map((tool) => (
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
  );
}
