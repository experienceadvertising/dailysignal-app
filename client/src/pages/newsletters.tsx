import { useQuery } from "@tanstack/react-query";
import { SEOHead } from "@/components/seo-head";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Newsletter } from "@shared/schema";
import { Mail, CalendarDays, ExternalLink, MessageSquare, Rss } from "lucide-react";
import { format } from "date-fns";

interface HNItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  comments?: string;
  industry?: string;
}

export default function NewslettersPage() {
  const { data: newsletters, isLoading } = useQuery<Newsletter[]>({
    queryKey: ["/api/newsletters"],
  });

  const { data: hnItems, isLoading: hnLoading } = useQuery<HNItem[]>({
    queryKey: ["/api/hn-feed"],
    queryFn: async () => {
      const res = await fetch("/api/hn-feed");
      if (!res.ok) return [];
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  const hasNewsletters = newsletters && newsletters.length > 0;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <SEOHead title="AI Newsletter Archive — DailySignal.app" description="Browse past editions of our personalized AI newsletter featuring curated tips, tool recommendations, and industry insights delivered to your inbox." canonicalPath="/newsletters" />
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-newsletters-title">Newsletter Archive</h1>
        <p className="text-muted-foreground mt-1">Browse past editions and the latest AI news from around the web.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="p-5 animate-pulse">
              <div className="h-4 bg-muted rounded w-20 mb-3" />
              <div className="h-5 bg-muted rounded w-3/4 mb-2" />
              <div className="h-3 bg-muted rounded w-full" />
            </Card>
          ))}
        </div>
      ) : hasNewsletters ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {newsletters.map((nl) => (
            <Dialog key={nl.id}>
              <DialogTrigger asChild>
                <Card className="p-5 cursor-pointer hover-elevate" data-testid={`card-newsletter-${nl.id}`}>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <CalendarDays className="w-3.5 h-3.5" />
                    {nl.sentDate ? format(new Date(nl.sentDate), "MMM d, yyyy") : ""}
                  </div>
                  <h3 className="font-semibold mb-1">{nl.subject}</h3>
                  {nl.recipientsCount && (
                    <p className="text-xs text-muted-foreground">
                      Sent to {nl.recipientsCount} subscriber{nl.recipientsCount !== 1 ? "s" : ""}
                    </p>
                  )}
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{nl.subject}</DialogTitle>
                  <p className="text-sm text-muted-foreground">
                    {nl.sentDate ? format(new Date(nl.sentDate), "MMMM d, yyyy") : ""}
                  </p>
                </DialogHeader>
                {nl.contentHtml ? (
                  <div className="prose prose-sm max-w-none dark:prose-invert mt-4" dangerouslySetInnerHTML={{ __html: nl.contentHtml }} />
                ) : (
                  <p className="text-muted-foreground">No content available.</p>
                )}
              </DialogContent>
            </Dialog>
          ))}
        </div>
      ) : null}

      <div>
        <div className="flex items-center justify-between mb-5 gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Rss className="w-5 h-5 text-orange-500" />
            <h2 className="text-xl font-bold">Latest AI News</h2>
            <Badge variant="secondary" className="text-xs">Live</Badge>
          </div>
          <Badge variant="secondary" className="text-xs">Multi-source</Badge>
        </div>

        {hnLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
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

      {!hasNewsletters && !isLoading && (
        <Card className="p-8 text-center bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 border-indigo-100 dark:border-indigo-900/30">
          <Mail className="w-10 h-10 text-indigo-500 mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-1 text-indigo-900 dark:text-indigo-200">Newsletter Coming Soon</h3>
          <p className="text-sm text-indigo-700 dark:text-indigo-300 max-w-md mx-auto">
            We're curating the best AI tips and tool recommendations. Enable email notifications in your profile to get notified when the first edition drops.
          </p>
        </Card>
      )}
    </div>
  );
}
