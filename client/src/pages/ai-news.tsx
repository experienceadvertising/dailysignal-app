import { useQuery } from "@tanstack/react-query";
import { SEOHead } from "@/components/seo-head";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Zap, ExternalLink, MessageSquare, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  comments?: string;
  industry?: string;
}

const SOURCE_COLORS: Record<string, string> = {
  "Hacker News": "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  "TechCrunch": "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  "The Verge": "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  "WIRED": "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  "Ars Technica": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
};

export default function AINewsPage() {
  const { data: newsItems, isLoading } = useQuery<NewsItem[]>({
    queryKey: ["/api/hn-feed"],
    queryFn: async () => {
      const res = await fetch("/api/hn-feed");
      if (!res.ok) return [];
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <SEOHead title="Breaking AI News — Latest from Top Tech Sources" description="Stay updated with the latest AI news aggregated from Hacker News, TechCrunch, The Verge, WIRED, and Ars Technica. Real-time updates on AI breakthroughs, product launches, and industry trends." keywords="AI news, artificial intelligence news, AI updates, tech news AI, ChatGPT news, AI industry news, machine learning news" ogImage="/images/og-news.png" canonicalPath="/news" />
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <Zap className="w-6 h-6 text-amber-500" />
            <h1 className="text-3xl font-bold" data-testid="text-news-title">Breaking AI News</h1>
            <Badge variant="secondary" className="text-xs">Live</Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            Real-time AI headlines from top tech sources, personalized to your industry.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {Object.entries(SOURCE_COLORS).map(([source, colorClass]) => (
          <span key={source} className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${colorClass}`}>
            {source}
          </span>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-start gap-3">
                <Skeleton className="w-6 h-5 rounded flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : newsItems && newsItems.length > 0 ? (
        <div className="space-y-3">
          {newsItems.map((item, i) => {
            const sourceColor = SOURCE_COLORS[item.source] || "bg-muted text-muted-foreground";
            let timeAgo = "";
            try {
              timeAgo = formatDistanceToNow(new Date(item.pubDate), { addSuffix: true });
            } catch {
              timeAgo = new Date(item.pubDate).toLocaleDateString("en-US", { month: "short", day: "numeric" });
            }

            return (
              <Card key={i} className="p-4 hover-elevate" data-testid={`card-news-${i}`}>
                <div className="flex items-start gap-3">
                  <span className="text-sm font-mono font-medium text-muted-foreground mt-0.5 w-6 text-right flex-shrink-0">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium leading-relaxed hover:text-primary transition-colors inline-flex items-start gap-1.5"
                      data-testid={`link-news-${i}`}
                    >
                      <span>{item.title}</span>
                      <ExternalLink className="w-3 h-3 flex-shrink-0 mt-1 opacity-40" />
                    </a>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <span className={`text-[11px] font-medium px-1.5 py-0.5 rounded ${sourceColor}`}>
                        {item.source}
                      </span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {timeAgo}
                      </span>
                      {item.comments && (
                        <a
                          href={item.comments}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline flex items-center gap-1"
                          data-testid={`link-news-discuss-${i}`}
                        >
                          <MessageSquare className="w-3 h-3" />
                          discuss
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <Zap className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-1" data-testid="text-news-empty">No news available</h3>
          <p className="text-muted-foreground text-sm">Check back later for trending AI stories.</p>
        </Card>
      )}
    </div>
  );
}
