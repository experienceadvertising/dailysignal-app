import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ToolCard } from "@/components/tool-card";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Tool } from "@shared/schema";
import { Bookmark, BookmarkCheck, ExternalLink, ArrowLeft, Star, Zap, Target, Users } from "lucide-react";

const pricingColors: Record<string, string> = {
  free: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  freemium: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  paid: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
};

const difficultyColors: Record<string, string> = {
  beginner: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  intermediate: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  advanced: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

export default function ToolDetailPage() {
  const [, params] = useRoute("/tools/:slug");
  const slug = params?.slug;
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tool, isLoading } = useQuery<Tool>({
    queryKey: ["/api/tools", slug],
    queryFn: async () => {
      const res = await fetch(`/api/tools/${slug}`);
      if (!res.ok) throw new Error("Tool not found");
      return res.json();
    },
    enabled: !!slug,
  });

  const { data: similarTools } = useQuery<Tool[]>({
    queryKey: ["/api/tools", slug, "similar"],
    queryFn: async () => {
      const res = await fetch(`/api/tools/${slug}/similar`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!slug,
  });

  const { data: bookmarkedIds } = useQuery<string[]>({
    queryKey: ["/api/bookmarks"],
    enabled: isAuthenticated,
  });

  const isBookmarked = tool ? (bookmarkedIds?.includes(tool.id) ?? false) : false;

  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      if (!tool) return;
      await apiRequest("POST", "/api/bookmarks", { toolId: tool.id });
    },
    onMutate: async () => {
      if (!tool) return;
      await queryClient.cancelQueries({ queryKey: ["/api/bookmarks"] });
      const prev = queryClient.getQueryData<string[]>(["/api/bookmarks"]);
      queryClient.setQueryData<string[]>(["/api/bookmarks"], (old = []) =>
        old.includes(tool.id) ? old.filter((id) => id !== tool.id) : [...old, tool.id]
      );
      return { prev };
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(["/api/bookmarks"], context?.prev);
      toast({ title: "Error", description: "Failed to update bookmark", variant: "destructive" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
    },
  });

  const features = (tool?.features as string[] | null) ?? [];

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <Skeleton className="h-8 w-32" />
        <div className="flex items-center gap-4">
          <Skeleton className="w-16 h-16 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-32" />
          </div>
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!tool) {
    return (
      <Card className="p-12 text-center max-w-lg mx-auto">
        <h2 className="font-semibold text-xl mb-2">Tool not found</h2>
        <p className="text-muted-foreground mb-4">The tool you're looking for doesn't exist.</p>
        <Link href="/tools">
          <Button>Back to Tools</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <Link href="/tools">
        <Button variant="ghost" size="sm" data-testid="button-back-to-tools">
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Tools
        </Button>
      </Link>

      <div className="flex flex-col sm:flex-row items-start gap-5">
        <img
          src={tool.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(tool.name)}&size=128&background=6366f1&color=fff&bold=true`}
          alt={tool.name}
          className="w-16 h-16 rounded-md object-cover flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold" data-testid="text-tool-detail-name">{tool.name}</h1>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Badge variant="secondary">{tool.category}</Badge>
            {tool.pricingType && (
              <span className={`text-xs px-2.5 py-1 rounded-md font-medium ${pricingColors[tool.pricingType] || ""}`}>
                {tool.pricingType}
              </span>
            )}
            {tool.difficultyLevel && (
              <span className={`text-xs px-2.5 py-1 rounded-md font-medium ${difficultyColors[tool.difficultyLevel] || ""}`}>
                {tool.difficultyLevel}
              </span>
            )}
            {tool.source === "yc" && (
              <span className="text-xs px-2.5 py-1 rounded-md font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" data-testid="badge-yc-detail">
                YC {tool.ycBatch}
              </span>
            )}
          </div>
          {tool.source === "yc" && (tool.ycTeamSize || tool.ycUrl) && (
            <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground flex-wrap">
              {tool.ycTeamSize && (
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> {tool.ycTeamSize} team members
                </span>
              )}
              {tool.ycUrl && (
                <a href={tool.ycUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline" data-testid="link-yc-profile">
                  View on Y Combinator
                </a>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {isAuthenticated && (
            <Button
              variant="outline"
              onClick={() => bookmarkMutation.mutate()}
              data-testid="button-bookmark-detail"
            >
              {isBookmarked ? (
                <BookmarkCheck className="w-4 h-4 mr-1.5 text-primary" />
              ) : (
                <Bookmark className="w-4 h-4 mr-1.5" />
              )}
              {isBookmarked ? "Saved" : "Save"}
            </Button>
          )}
          {tool.websiteUrl && (
            <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer">
              <Button data-testid="button-try-tool">
                Try it now <ExternalLink className="w-4 h-4 ml-1.5" />
              </Button>
            </a>
          )}
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="features" data-testid="tab-features">Features</TabsTrigger>
          <TabsTrigger value="use-cases" data-testid="tab-use-cases">Use Cases</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <Card className="p-6">
            <p className="leading-relaxed text-foreground whitespace-pre-line" data-testid="text-tool-description">
              {tool.descriptionLong || tool.descriptionShort || "No description available."}
            </p>
            {features.length > 0 && (
              <div className="mt-6 pt-6 border-t">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Star className="w-4 h-4 text-primary" /> Key Features
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {features.map((f: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Zap className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="features" className="mt-6">
          <Card className="p-6">
            {features.length > 0 ? (
              <ul className="space-y-4">
                {features.map((f: string, i: number) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Zap className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{f}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">No features listed yet.</p>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="use-cases" className="mt-6">
          <Card className="p-6">
            {tool.industries && tool.industries.length > 0 ? (
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" /> Industry-Specific Use Cases
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {tool.industries.map((industry: string) => (
                    <Card key={industry} className="p-4">
                      <Badge variant="secondary" className="mb-2">{industry}</Badge>
                      <p className="text-sm text-muted-foreground">
                        Use {tool.name} to enhance your {industry.toLowerCase()} workflows with AI-powered automation and insights.
                      </p>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">No specific use cases listed yet.</p>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      {similarTools && similarTools.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Similar Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {similarTools.map((t) => (
              <ToolCard
                key={t.id}
                tool={t}
                showBookmark={isAuthenticated}
                isBookmarked={bookmarkedIds?.includes(t.id) ?? false}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
