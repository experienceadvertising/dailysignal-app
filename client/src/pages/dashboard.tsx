import { useState, useCallback, useEffect, useRef, memo, useMemo } from "react";
import { useAuth } from "@/hooks/use-auth";
import { SEOHead } from "@/components/seo-head";
import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import type { Tool, UserProfile } from "@shared/schema";
import {
  Bookmark, BookmarkCheck, CalendarDays, Compass, Lightbulb, ArrowRight,
  Sparkles, ExternalLink, MessageSquare, Target, X, Copy, Check,
  Zap, BookOpen, Workflow, Trophy, Eye, Wrench, Star, RefreshCw,
  ChevronDown, ArrowUpRight, Bell, ChevronLeft, ChevronRight,
} from "lucide-react";
import { Link } from "wouter";
import { ToolCard } from "@/components/tool-card";
import { InstallPrompt } from "@/components/install-prompt";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface FeedItemData {
  id: string;
  type: "tip" | "strategy" | "workflow" | "challenge" | "insight" | "tool_spotlight";
  title: string;
  body: string;
  category: string;
  goals: string[];
  interests: string[];
  industries: string[];
  difficulty: "beginner" | "intermediate" | "advanced" | "all";
  actionLabel?: string;
  actionUrl?: string;
  toolSlug?: string;
  score: number;
}

interface FeedResponse {
  items: FeedItemData[];
  total: number;
  page: number;
  hasMore: boolean;
  savedIds: string[];
}

const goalLabels: Record<string, string> = {
  job_effectiveness: "Be more effective at work",
  business_growth: "Grow your business",
  learn_ai: "Learn about AI",
  explore_career: "Explore AI careers",
};

const goalSubtitles: Record<string, string> = {
  job_effectiveness: "Tips and strategies selected to boost your productivity and streamline your workflow.",
  business_growth: "AI strategies handpicked to help you scale, automate, and grow your business.",
  learn_ai: "Curated tips and resources to help you understand and experiment with AI.",
  explore_career: "Strategies and insights to help you build skills for an AI-focused career.",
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

const feedTypeConfig: Record<string, { icon: any; label: string; color: string; bgColor: string }> = {
  tip: {
    icon: Lightbulb,
    label: "Quick Tip",
    color: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-100 dark:bg-amber-900/30",
  },
  strategy: {
    icon: Target,
    label: "Strategy",
    color: "text-indigo-600 dark:text-indigo-400",
    bgColor: "bg-indigo-100 dark:bg-indigo-900/30",
  },
  workflow: {
    icon: Workflow,
    label: "Workflow",
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
  },
  challenge: {
    icon: Trophy,
    label: "Challenge",
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-900/30",
  },
  insight: {
    icon: Eye,
    label: "Insight",
    color: "text-sky-600 dark:text-sky-400",
    bgColor: "bg-sky-100 dark:bg-sky-900/30",
  },
  tool_spotlight: {
    icon: Wrench,
    label: "Tool Spotlight",
    color: "text-rose-600 dark:text-rose-400",
    bgColor: "bg-rose-100 dark:bg-rose-900/30",
  },
};

const difficultyLabels: Record<string, string> = {
  beginner: "Beginner-Friendly",
  intermediate: "Intermediate",
  advanced: "Advanced",
  all: "All Levels",
};

interface HNItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  comments?: string;
  industry?: string;
}

const sourceColors: Record<string, string> = {
  "Hacker News": "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  "TechCrunch": "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  "The Verge": "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  "Ars Technica": "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  "WIRED": "bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400",
};

function StatCard({ icon: Icon, label, value, loading }: { icon: any; label: string; value: number | string; loading: boolean }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Icon className="w-4 h-4 text-primary" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          {loading ? (
            <Skeleton className="h-6 w-10 mt-0.5" />
          ) : (
            <p className="text-xl font-bold" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, '-')}`}>{value}</p>
          )}
        </div>
      </div>
    </Card>
  );
}

function formatFeedBody(body: string) {
  if (body.includes("\n")) {
    const lines = body.split("\n").map(l => l.trim()).filter(Boolean);
    const labelPattern = /^(Step \d+[:\s]?|^\d+[\)\.]?\s?|Week \d+\s*[—\-:]?\s?|Tier \d+\s*[—\-:]?\s?|Day \d+[:\s]?\s?)/i;
    const hasLabels = lines.some(l => labelPattern.test(l));

    if (hasLabels) {
      const intro = !labelPattern.test(lines[0]) ? lines.shift() : null;
      return (
        <>
          {intro && <p className="mb-3">{intro}</p>}
          <div className="space-y-2">
            {lines.map((line, i) => {
              const match = line.match(labelPattern);
              const label = match ? match[0].trim() : "";
              const content = match ? line.slice(match[0].length).trim() : line;
              return (
                <div key={i} className="flex gap-2">
                  {label && <span className="font-semibold text-foreground whitespace-nowrap">{label}</span>}
                  <span>{content}</span>
                </div>
              );
            })}
          </div>
        </>
      );
    }

    const hasBulletLines = lines.length > 1;
    if (hasBulletLines) {
      const isFirstIntro = lines[0].length > 80 || (!lines[0].startsWith("-") && lines.slice(1).every(l => l.length < lines[0].length * 1.5));
      const intro = isFirstIntro && lines.length > 2 ? lines.shift() : null;
      return (
        <>
          {intro && <p className="mb-3">{intro}</p>}
          <ul className="space-y-1.5 list-none">
            {lines.map((line, i) => {
              const cleaned = line.replace(/^[-]/, "").trim();
              return (
                <li key={i} className="flex gap-2 items-start">
                  <span className="text-primary mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-primary/60" />
                  <span>{cleaned}</span>
                </li>
              );
            })}
          </ul>
        </>
      );
    }
  }

  const stepPattern = /(?:Step \d+[:\s]|^\d+[\)\.])/;
  const weekPattern = /Week \d+\s*[—\-:]/;
  const tierPattern = /Tier \d+\s*[—\-:]/;
  const dayPattern = /Day \d+[:\s]/;

  if (stepPattern.test(body) || weekPattern.test(body) || tierPattern.test(body) || dayPattern.test(body)) {
    const parts = body.split(/(?=(?:Step \d+[:\s]|\d+[\)\.]\s|Week \d+\s*[—\-:]|Tier \d+\s*[—\-:]|Day \d+[:\s]))/g).filter(Boolean);
    if (parts.length > 1) {
      const intro = !parts[0].match(/^(?:Step \d|Week \d|Tier \d|Day \d|\d[\)\.])/i) ? parts.shift() : null;
      return (
        <>
          {intro && <p className="mb-3">{intro.trim()}</p>}
          <div className="space-y-2">
            {parts.map((part, i) => {
              const match = part.match(/^(Step \d+[:\s]?|\d+[\)\.]?\s?|Week \d+\s*[—\-:]?\s?|Tier \d+\s*[—\-:]?\s?|Day \d+[:\s]?\s?)/i);
              const label = match ? match[0].trim() : "";
              const content = match ? part.slice(match[0].length).trim() : part.trim();
              return (
                <div key={i} className="flex gap-2">
                  {label && <span className="font-semibold text-foreground whitespace-nowrap">{label}</span>}
                  <span>{content}</span>
                </div>
              );
            })}
          </div>
        </>
      );
    }
  }

  return <p>{body}</p>;
}

function getRelevanceLabel(score: number): { label: string; color: string } | null {
  if (score >= 10) return { label: "Top match", color: "text-emerald-600 dark:text-emerald-400" };
  if (score >= 6) return { label: "Good match", color: "text-sky-600 dark:text-sky-400" };
  return null;
}

const FeedCard = memo(function FeedCard({ item, onDismiss, isSaved, onToggleSave, isDailyPick }: {
  item: FeedItemData;
  onDismiss: (id: string) => void;
  isSaved: boolean;
  onToggleSave: (id: string, saved: boolean) => void;
  isDailyPick?: boolean;
}) {
  const config = feedTypeConfig[item.type] || feedTypeConfig.tip;
  const Icon = config.icon;
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const relevance = getRelevanceLabel(item.score);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(`${item.title}\n\n${item.body}`).then(() => {
      setCopied(true);
      toast({ title: "Copied to clipboard" });
      setTimeout(() => setCopied(false), 2000);
    });
  }, [item.title, item.body, toast]);

  return (
    <Card
      className={`p-5 relative group ${isDailyPick ? "border-primary/40 bg-primary/[0.03]" : ""}`}
      data-testid={`feed-item-${item.id}`}
    >
      {isDailyPick && (
        <div className="flex items-center gap-1.5 mb-3">
          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">Today's Pick</span>
        </div>
      )}

      <div className="absolute top-3 right-3 flex items-center gap-0.5 invisible group-hover:visible">
        <Button
          size="icon"
          variant="ghost"
          onClick={handleCopy}
          data-testid={`button-copy-${item.id}`}
        >
          {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => onToggleSave(item.id, isSaved)}
          data-testid={`button-save-${item.id}`}
        >
          {isSaved ? <BookmarkCheck className="w-4 h-4 text-primary" /> : <Bookmark className="w-4 h-4" />}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => onDismiss(item.id)}
          data-testid={`button-dismiss-${item.id}`}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-md ${config.bgColor} flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-5 h-5 ${config.color}`} />
        </div>
        <div className="min-w-0 flex-1 pr-8">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <Badge variant="secondary" className="text-xs">
              {config.label}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {item.category}
            </Badge>
            {item.difficulty !== "all" && (
              <span className="text-xs text-muted-foreground">
                {difficultyLabels[item.difficulty]}
              </span>
            )}
            {relevance && (
              <span className={`text-xs font-medium ${relevance.color}`}>
                {relevance.label}
              </span>
            )}
          </div>
          <h3 className="font-semibold text-base mb-2" data-testid={`text-feed-title-${item.id}`}>{item.title}</h3>
          <div className="text-sm text-muted-foreground leading-relaxed" data-testid={`text-feed-body-${item.id}`}>
            {formatFeedBody(item.body)}
          </div>

          {item.toolSlug && (
            <div className="mt-3">
              <Link href={`/tools/${item.toolSlug}`}>
                <Button variant="outline" size="sm" data-testid={`link-tool-${item.toolSlug}`}>
                  View Tool <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
});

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

  const sources = [...new Set(hnItems.map(i => i.source))];

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-orange-500" />
          <h2 className="text-base font-bold" data-testid="text-news-header">Trending AI News</h2>
          <Badge variant="secondary" className="text-xs">Live</Badge>
        </div>
      </div>
      {sources.length > 1 && (
        <div className="flex items-center gap-1.5 mb-3 flex-wrap">
          {sources.slice(0, 5).map(s => (
            <span key={s} className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${sourceColors[s] || "bg-muted text-muted-foreground"}`}>
              {s}
            </span>
          ))}
        </div>
      )}
      <div className="space-y-3">
        {hnItems.slice(0, 10).map((item, i) => (
          <div key={i} className="flex items-start gap-3 group" data-testid={`item-news-${i}`}>
            <span className="text-xs text-muted-foreground mt-1 w-5 text-right flex-shrink-0">{i + 1}.</span>
            <div className="min-w-0 flex-1">
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm leading-relaxed group-hover:text-primary transition-colors line-clamp-2"
                data-testid={`link-news-item-${i}`}
              >
                {item.title}
              </a>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${sourceColors[item.source] || "bg-muted text-muted-foreground"}`}>
                  {item.source}
                </span>
                {item.industry && (
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                    {item.industry}
                  </span>
                )}
                {item.comments && (
                  <a
                    href={item.comments}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground hover:text-primary transition-colors"
                    data-testid={`link-news-discuss-${i}`}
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

function NewThisWeekSection() {
  const { data: newTools, isLoading } = useQuery<Tool[]>({
    queryKey: ["/api/tools/new-this-week"],
  });

  if (isLoading) {
    return (
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Skeleton className="w-5 h-5" />
          <Skeleton className="h-6 w-40" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-md" />
          ))}
        </div>
      </Card>
    );
  }

  if (!newTools || newTools.length === 0) return null;

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-500" />
          <h2 className="text-base font-bold">New This Week</h2>
          <Badge variant="secondary" className="text-xs">{newTools.length}</Badge>
        </div>
      </div>
      <div className="space-y-2">
        {newTools.slice(0, 5).map((tool) => (
          <Link key={tool.id} href={`/tools/${tool.slug}`}>
            <div className="flex items-center gap-3 p-2.5 rounded-md hover-elevate cursor-pointer" data-testid={`link-new-tool-${tool.slug}`}>
              <img
                src={tool.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(tool.name)}&size=64&background=6366f1&color=fff&bold=true`}
                alt={tool.name}
                className="w-8 h-8 rounded-md object-cover flex-shrink-0"
                loading="lazy"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{tool.name}</p>
                <p className="text-xs text-muted-foreground truncate">{tool.category}</p>
              </div>
              <Badge variant="outline" className="text-xs text-emerald-600 dark:text-emerald-400 flex-shrink-0">New</Badge>
            </div>
          </Link>
        ))}
      </div>
    </Card>
  );
}

function RecommendedToolsSection() {
  const { data: recommendedTools, isLoading } = useQuery<Tool[]>({
    queryKey: ["/api/tools/recommended"],
  });

  const { data: bookmarkedIds } = useQuery<string[]>({
    queryKey: ["/api/bookmarks"],
  });

  if (isLoading) {
    return (
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Skeleton className="w-5 h-5" />
          <Skeleton className="h-6 w-40" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-md" />
          ))}
        </div>
      </Card>
    );
  }

  if (!recommendedTools || recommendedTools.length === 0) return null;

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-primary" />
          <h2 className="text-base font-bold">Top Tools for You</h2>
        </div>
        <Link href="/tools">
          <Button variant="ghost" size="sm" data-testid="link-browse-tools">
            Browse All <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </Link>
      </div>
      <div className="space-y-2">
        {recommendedTools.slice(0, 5).map((tool) => (
          <Link key={tool.id} href={`/tools/${tool.slug}`}>
            <div className="flex items-center gap-3 p-2.5 rounded-md hover-elevate cursor-pointer" data-testid={`link-recommended-${tool.slug}`}>
              <img
                src={tool.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(tool.name)}&size=64&background=6366f1&color=fff&bold=true`}
                alt={tool.name}
                className="w-8 h-8 rounded-md object-cover flex-shrink-0"
                loading="lazy"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{tool.name}</p>
                <p className="text-xs text-muted-foreground truncate">{tool.category}</p>
              </div>
              {tool.pricingType === "free" && (
                <Badge variant="secondary" className="text-xs flex-shrink-0">Free</Badge>
              )}
            </div>
          </Link>
        ))}
      </div>
    </Card>
  );
}

function NotificationPrompt() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const queryClient = useQueryClient();

  const updateProfileMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", "/api/profile", { pushNotifications: "enabled" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
  });

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "default") return;
    if (localStorage.getItem("ds_notif_dismissed")) return;

    const timer = setTimeout(() => setVisible(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleEnable = async () => {
    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        updateProfileMutation.mutate();
        new Notification("DailySignal", {
          body: "You'll now receive AI tips and tool recommendations!",
          icon: "/favicon.ico",
        });
      }
    } catch {}
    setDismissed(true);
    localStorage.setItem("ds_notif_dismissed", "true");
  };

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem("ds_notif_dismissed", "true");
  };

  if (!visible || dismissed) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-50 max-w-sm w-full animate-in slide-in-from-right-full duration-500"
      data-testid="notification-prompt"
    >
      <Card className="p-4 shadow-lg border-primary/20">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
            <Bell className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-sm" data-testid="text-notif-title">
                Stay in the loop
              </h3>
              <button
                onClick={handleDismiss}
                className="flex-shrink-0 text-muted-foreground hover-elevate rounded-md p-0.5"
                data-testid="button-notif-dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-1" data-testid="text-notif-body">
              Get notified about new AI tips, trending tools, and personalized recommendations.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button
                size="sm"
                onClick={handleEnable}
                data-testid="button-notif-enable"
              >
                <Bell className="w-3.5 h-3.5 mr-1.5" />
                Enable notifications
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleDismiss}
                data-testid="button-notif-later"
              >
                Maybe later
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function SavedItemsSection({ savedIds, allItems, onToggleSave, onDismiss }: {
  savedIds: string[];
  allItems: FeedItemData[];
  onToggleSave: (id: string, saved: boolean) => void;
  onDismiss: (id: string) => void;
}) {
  const savedItems = allItems.filter((item) => savedIds.includes(item.id));
  if (savedItems.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <BookmarkCheck className="w-4 h-4 text-primary" />
        <h3 className="font-semibold text-sm" data-testid="text-saved-header">Saved Tips ({savedItems.length})</h3>
      </div>
      {savedItems.slice(0, 3).map((item) => {
        const config = feedTypeConfig[item.type] || feedTypeConfig.tip;
        const Icon = config.icon;
        return (
          <Card key={item.id} className="p-3" data-testid={`saved-item-${item.id}`}>
            <div className="flex items-start gap-3">
              <div className={`w-8 h-8 rounded-md ${config.bgColor} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-4 h-4 ${config.color}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{item.title}</p>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{item.body.slice(0, 80)}...</p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => onToggleSave(item.id, true)}
                data-testid={`button-unsave-sidebar-${item.id}`}
              >
                <BookmarkCheck className="w-3.5 h-3.5 text-primary" />
              </Button>
            </div>
          </Card>
        );
      })}
      {savedItems.length > 3 && (
        <p className="text-xs text-muted-foreground text-center">+ {savedItems.length - 3} more saved</p>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const filterScrollRef = useRef<HTMLDivElement>(null);

  const { data: stats, isLoading: statsLoading } = useQuery<{ bookmarked: number; daysActive: number; toolsExplored: number }>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  const {
    data: feedData,
    isLoading: feedLoading,
    isFetching: feedRefreshing,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<FeedResponse>({
    queryKey: ["/api/feed"],
    queryFn: async ({ pageParam }) => {
      const res = await fetch(`/api/feed?page=${pageParam}&limit=10`);
      if (!res.ok) throw new Error("Failed to fetch feed");
      return res.json();
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.hasMore ? lastPage.page + 1 : undefined,
  });

  const dismissMutation = useMutation({
    mutationFn: async (feedItemId: string) => {
      await apiRequest("POST", "/api/feed/dismiss", { feedItemId });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/feed"] });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async ({ feedItemId, unsave }: { feedItemId: string; unsave: boolean }) => {
      await apiRequest("POST", unsave ? "/api/feed/unsave" : "/api/feed/save", { feedItemId });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/feed"] });
    },
  });

  const handleDismiss = useCallback((id: string) => {
    dismissMutation.mutate(id);
  }, [dismissMutation]);

  const handleToggleSave = useCallback((id: string, currentlySaved: boolean) => {
    saveMutation.mutate({ feedItemId: id, unsave: currentlySaved });
  }, [saveMutation]);

  const displayName = user?.firstName || user?.email?.split("@")[0] || "there";

  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const subtitle = profile?.primaryGoal && goalSubtitles[profile.primaryGoal]
    ? goalSubtitles[profile.primaryGoal]
    : "Your personalized AI tips, strategies, and tool recommendations.";

  const interestTags = profile?.interests
    ?.map((i: string) => interestLabels[i])
    .filter(Boolean)
    .slice(0, 3) ?? [];

  const allFeedItems = feedData?.pages.flatMap((p) => p.items) ?? [];
  const totalItems = feedData?.pages[0]?.total ?? 0;
  const savedIds = feedData?.pages[0]?.savedIds ?? [];

  const dailyPick = activeFilter === "all" && allFeedItems.length > 0 ? allFeedItems[0] : null;
  const remainingItems = activeFilter === "all"
    ? allFeedItems.slice(1)
    : allFeedItems.filter((item) => item.type === activeFilter);

  const typeCounts: Record<string, number> = {};
  for (const item of allFeedItems) {
    typeCounts[item.type] = (typeCounts[item.type] || 0) + 1;
  }

  const filterOptions = [
    { value: "all", label: "All", icon: Sparkles, count: totalItems },
    { value: "tip", label: "Tips", icon: Lightbulb, count: typeCounts.tip || 0 },
    { value: "strategy", label: "Strategies", icon: Target, count: typeCounts.strategy || 0 },
    { value: "workflow", label: "Workflows", icon: Workflow, count: typeCounts.workflow || 0 },
    { value: "challenge", label: "Challenges", icon: Trophy, count: typeCounts.challenge || 0 },
    { value: "insight", label: "Insights", icon: Eye, count: typeCounts.insight || 0 },
    { value: "tool_spotlight", label: "Spotlights", icon: Wrench, count: typeCounts.tool_spotlight || 0 },
    { value: "saved", label: "Saved", icon: BookmarkCheck, count: savedIds.length },
  ];

  const savedFeedItems = activeFilter === "saved"
    ? allFeedItems.filter((item) => savedIds.includes(item.id))
    : [];

  const displayItems = activeFilter === "saved" ? savedFeedItems : remainingItems;

  return (
    <div className="space-y-6">
      <SEOHead title="Your AI Dashboard — Personalized Tips & Tools" description="Your personalized AI dashboard with daily tips, tool recommendations, and curated strategies matched to your industry, skill level, and goals." ogImage="/images/og-dashboard.png" canonicalPath="/dashboard" />
      <InstallPrompt />
      <NotificationPrompt />
      <div>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="text-3xl font-bold" data-testid="text-welcome">
            {timeGreeting}, {displayName}
          </h1>
          <span className="text-sm text-muted-foreground" data-testid="text-today-date">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </span>
        </div>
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard icon={Bookmark} label="Bookmarked" value={stats?.bookmarked ?? 0} loading={statsLoading} />
        <StatCard icon={CalendarDays} label="Days Active" value={stats?.daysActive ?? 1} loading={statsLoading} />
        <StatCard icon={Compass} label="Tools Explored" value={stats?.toolsExplored ?? 0} loading={statsLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold" data-testid="text-feed-header">Your AI Feed</h2>
              {totalItems > 0 && (
                <span className="text-sm text-muted-foreground">
                  {totalItems} items
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                qc.resetQueries({ queryKey: ["/api/feed"] });
                toast({ title: "Feed refreshed", description: "Your feed has been updated." });
              }}
              disabled={feedRefreshing}
              data-testid="button-refresh-feed"
            >
              <RefreshCw className={`w-4 h-4 ${feedRefreshing ? "animate-spin" : ""}`} />
            </Button>
          </div>

          <div className="relative">
            <div
              ref={filterScrollRef}
              className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-1"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {filterOptions.map((opt) => (
                <Button
                  key={opt.value}
                  variant={activeFilter === opt.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveFilter(opt.value)}
                  className="flex-shrink-0"
                  data-testid={`button-filter-${opt.value}`}
                >
                  <opt.icon className="w-3.5 h-3.5 mr-1" />
                  {opt.label}
                  {opt.count > 0 && (
                    <span className="ml-1 text-[10px] opacity-70">{opt.count}</span>
                  )}
                </Button>
              ))}
            </div>
          </div>

          {feedLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Card key={i} className="p-5">
                  <div className="flex items-start gap-4">
                    <Skeleton className="w-10 h-10 rounded-md flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="flex gap-2">
                        <Skeleton className="h-5 w-20" />
                        <Skeleton className="h-5 w-16" />
                      </div>
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <>
              {dailyPick && activeFilter === "all" && (
                <FeedCard
                  item={dailyPick}
                  onDismiss={handleDismiss}
                  isSaved={savedIds.includes(dailyPick.id)}
                  onToggleSave={handleToggleSave}
                  isDailyPick
                />
              )}

              {displayItems.length === 0 ? (
                <Card className="p-8 text-center">
                  <Sparkles className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">
                    {activeFilter === "saved"
                      ? "No saved items yet. Save tips you find useful by hovering over a card and clicking the bookmark icon."
                      : activeFilter !== "all"
                        ? `No ${activeFilter.replace("_", " ")} items available. Try a different filter.`
                        : "You've seen all the tips! Check back later for new content."}
                  </p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {displayItems.map((item) => (
                    <FeedCard
                      key={item.id}
                      item={item}
                      onDismiss={handleDismiss}
                      isSaved={savedIds.includes(item.id)}
                      onToggleSave={handleToggleSave}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {hasNextPage && activeFilter === "all" && (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                data-testid="button-load-more"
              >
                {isFetchingNextPage ? (
                  "Loading..."
                ) : (
                  <>
                    Load More <ChevronDown className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <SavedItemsSection
            savedIds={savedIds}
            allItems={allFeedItems}
            onToggleSave={handleToggleSave}
            onDismiss={handleDismiss}
          />
          <NewThisWeekSection />
          <RecommendedToolsSection />
          <HNFeedSection />
        </div>
      </div>
    </div>
  );
}
