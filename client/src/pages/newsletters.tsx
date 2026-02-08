import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Newsletter } from "@shared/schema";
import { Mail, CalendarDays } from "lucide-react";
import { format } from "date-fns";

export default function NewslettersPage() {
  const { data: newsletters, isLoading } = useQuery<Newsletter[]>({
    queryKey: ["/api/newsletters"],
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Newsletter Archive</h1>
        <p className="text-muted-foreground mt-1">Browse past editions of our AI tools newsletter.</p>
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
      ) : newsletters && newsletters.length > 0 ? (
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
      ) : (
        <Card className="p-12 text-center">
          <Mail className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-1">No newsletters yet</h3>
          <p className="text-muted-foreground text-sm">Check back soon for our first edition!</p>
        </Card>
      )}
    </div>
  );
}
