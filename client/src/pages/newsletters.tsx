import { useQuery } from "@tanstack/react-query";
import { SEOHead } from "@/components/seo-head";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Rss, MessageSquare } from "lucide-react";

interface HNItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  comments?: string;
  industry?: string;
}

export default function NewslettersPage() {
  const { data: hnItems, isLoading: hnLoading } = useQuery<HNItem[]>({
    queryKey: ["/api/hn-feed"],
    queryFn: async () => {
      const res = await fetch("/api/hn-feed");
      if (!res.ok) return [];
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <SEOHead title="AI News Feed — DailySignal.app" description="Live AI news aggregated from top sources including Hacker News, TechCrunch, The Verge, WIRED, and more. Stay current with the latest developments in artificial intelligence." ogImage="/images/og-news.png" canonicalPath="/newsletters" />
      <div>
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl font-bold" data-testid="text-newsletters-title">AI News Feed</h1>
          <Badge variant="secondary" className="text-xs">
            <Rss className="w-3 h-3 mr-1" />
            Live
          </Badge>
        </div>
        <p className="text-muted-foreground mt-1">The latest AI stories aggregated from top sources across the web.</p>
      </div>

      {hnLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Card key={i} className="p-4 animate-pulse">
              <div className="h-4 bg-muted rounded w-3/4 mb-2" />
              <div className="h-3 bg-muted rounded w-24" />
            </Card>
          ))}
        </div>
      ) : hnItems && hnItems.length > 0 ? (
        <div className="space-y-3">
          {hnItems.map((item, i) => (
            <Card key={i} className="p-4 hover-elevate" data-testid={`card-hn-news-${i}`}>
              <div className="flex items-start gap-3">
                <span className="text-sm font-medium text-muted-foreground mt-0.5 w-6 text-right flex-shrink-0">{i + 1}.</span>
                <div className="min-w-0 flex-1">
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium leading-relaxed hover:text-primary transition-colors"
                    data-testid={`link-hn-news-${i}`}
                  >
                    {item.title}
                  </a>
                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      {item.source}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.pubDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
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
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <MessageSquare className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-1">No news available</h3>
          <p className="text-muted-foreground text-sm">Check back later for trending AI stories.</p>
        </Card>
      )}
    </div>
  );
}
