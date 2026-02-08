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
import {
  Bookmark, BookmarkCheck, ExternalLink, ArrowLeft, Star, Zap, Target, Users,
  Layers, DollarSign, BarChart3, Package, Info, CheckCircle2, Building2, Lock, ArrowRight
} from "lucide-react";
import { SEOHead } from "@/components/seo-head";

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

function getUseCaseDescription(toolName: string, industry: string): string {
  const key = industry.toLowerCase();
  const descriptions: Record<string, string> = {
    development: `Integrate ${toolName} into your development pipeline to automate code reviews, streamline CI/CD processes, and accelerate shipping cycles.`,
    marketing: `Leverage ${toolName} to create data-driven campaigns, automate content distribution, and measure ROI across channels.`,
    healthcare: `Deploy ${toolName} in clinical workflows to improve patient outcomes, streamline documentation, and ensure compliance.`,
    finance: `Use ${toolName} to automate financial analysis, detect anomalies, and generate real-time reporting dashboards.`,
    design: `Incorporate ${toolName} into your design workflow to rapidly prototype, generate variations, and test visual concepts.`,
    sales: `Empower your sales team with ${toolName} to identify prospects, personalize outreach, and close deals faster.`,
    hr: `Streamline talent management with ${toolName} for smarter recruiting, onboarding automation, and employee engagement.`,
    education: `Transform learning experiences with ${toolName} through personalized content, automated grading, and student analytics.`,
    product: `Accelerate product development with ${toolName} for user research, feature prioritization, and rapid iteration.`,
    security: `Strengthen your security posture with ${toolName} for threat detection, vulnerability scanning, and incident response.`,
  };
  return descriptions[key] || `Transform your ${industry.toLowerCase()} workflows with ${toolName}'s AI-powered capabilities for increased efficiency and better outcomes.`;
}

function formatYcBatch(batch: string | null | undefined): string {
  if (!batch) return "";
  const match = batch.match(/^([SWF])(\d{2,4})$/i);
  if (!match) return batch;
  const seasonMap: Record<string, string> = { S: "Summer", W: "Winter", F: "Fall" };
  const season = seasonMap[match[1].toUpperCase()] || match[1];
  const year = match[2].length === 2 ? `20${match[2]}` : match[2];
  return `${season} ${year}`;
}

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
  const isYc = tool?.source === "yc";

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
          <Button data-testid="button-back-not-found">Back to Tools</Button>
        </Link>
      </Card>
    );
  }

  const seoDescription = tool.descriptionShort
    ? tool.descriptionShort.slice(0, 150)
    : `Discover ${tool.name}, an AI-powered ${tool.category.toLowerCase()} tool.`;
  const seoTitle = `${tool.name} - ${tool.category} AI Tool${isYc ? " (YC-Backed)" : ""}`;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <SEOHead
        title={seoTitle}
        description={`${seoDescription} Compare features, pricing, and use cases. ${isYc ? "Backed by Y Combinator." : ""} Find the best AI tools at AI Tools Academy.`}
        keywords={`${tool.name}, ${tool.category} AI tool, ${tool.name} review, ${tool.name} pricing, AI ${tool.category.toLowerCase()} software, best ${tool.category.toLowerCase()} AI tools`}
        canonicalPath={`/tools/${tool.slug}`}
      />

      {isYc && (
        <div
          className="rounded-md px-4 py-2.5 flex items-center gap-2 flex-wrap"
          style={{
            background: "linear-gradient(135deg, rgba(251,146,60,0.15) 0%, rgba(249,115,22,0.08) 100%)",
          }}
          data-testid="banner-yc-gradient"
        >
          <Building2 className="w-4 h-4 text-orange-600 dark:text-orange-400" />
          <span className="text-sm font-medium text-orange-700 dark:text-orange-400">
            Y Combinator {formatYcBatch(tool.ycBatch)} Company
          </span>
        </div>
      )}

      <Link href="/tools">
        <Button variant="ghost" size="sm" data-testid="button-back-to-tools">
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Tools
        </Button>
      </Link>

      <div className="flex flex-col sm:flex-row items-start gap-5 flex-wrap">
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
              <Badge variant="outline" className={pricingColors[tool.pricingType] || ""} data-testid="badge-pricing">
                {tool.pricingType}
              </Badge>
            )}
            {tool.difficultyLevel && (
              <Badge variant="outline" className={difficultyColors[tool.difficultyLevel] || ""} data-testid="badge-difficulty">
                {tool.difficultyLevel}
              </Badge>
            )}
            {isYc && (
              <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" data-testid="badge-yc-detail">
                YC {tool.ycBatch}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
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

      {isYc && (
        <Card className="p-5" data-testid="card-yc-info">
          <div className="flex items-start gap-3 mb-4 flex-wrap">
            <Building2 className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
            <h3 className="font-semibold text-lg">Y Combinator Company</h3>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {tool.ycBatch && (
              <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" data-testid="badge-yc-batch">
                {formatYcBatch(tool.ycBatch)}
              </Badge>
            )}
            {tool.ycTeamSize && (
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground" data-testid="text-yc-team-size">
                <Users className="w-4 h-4" />
                <span>{tool.ycTeamSize} team members</span>
              </div>
            )}
            {tool.ycStatus && (
              <Badge variant="outline" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" data-testid="badge-yc-status">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                {tool.ycStatus}
              </Badge>
            )}
            {tool.ycUrl && (
              <a href={tool.ycUrl} target="_blank" rel="noopener noreferrer" data-testid="link-yc-profile">
                <Button variant="outline" size="sm">
                  <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                  YC Profile
                </Button>
              </a>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-4" data-testid="text-yc-about">
            {tool.name} is a Y Combinator-backed company{tool.ycBatch ? ` from the ${formatYcBatch(tool.ycBatch)} batch` : ""}. YC companies go through an intensive program and receive funding, mentorship, and access to a powerful alumni network.
          </p>
        </Card>
      )}

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="features" data-testid="tab-features">Features</TabsTrigger>
          <TabsTrigger value="use-cases" data-testid="tab-use-cases">Use Cases</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6 space-y-6">
          <Card className="p-6">
            <p className="leading-relaxed text-foreground whitespace-pre-line" data-testid="text-tool-description">
              {tool.descriptionLong || tool.descriptionShort || "No description available."}
            </p>
            {features.length > 0 && (
              <div className="mt-6 pt-6 border-t">
                <h3 className="font-semibold mb-4 flex items-center gap-2 flex-wrap">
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

          <div data-testid="section-quick-facts">
            <h3 className="font-semibold mb-3 flex items-center gap-2 flex-wrap">
              <Info className="w-4 h-4 text-primary" /> Quick Facts
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <Card className="p-4 text-center" data-testid="fact-category">
                <Layers className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                <p className="text-xs text-muted-foreground mb-1">Category</p>
                <p className="text-sm font-medium">{tool.category}</p>
              </Card>
              <Card className="p-4 text-center" data-testid="fact-pricing">
                <DollarSign className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                <p className="text-xs text-muted-foreground mb-1">Pricing</p>
                <p className="text-sm font-medium capitalize">{tool.pricingType || "N/A"}</p>
              </Card>
              <Card className="p-4 text-center" data-testid="fact-difficulty">
                <BarChart3 className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                <p className="text-xs text-muted-foreground mb-1">Difficulty</p>
                <p className="text-sm font-medium capitalize">{tool.difficultyLevel || "N/A"}</p>
              </Card>
              <Card className="p-4 text-center" data-testid="fact-features">
                <Package className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                <p className="text-xs text-muted-foreground mb-1">Features</p>
                <p className="text-sm font-medium">{features.length}</p>
              </Card>
              <Card className="p-4 text-center" data-testid="fact-source">
                <Building2 className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                <p className="text-xs text-muted-foreground mb-1">Source</p>
                <p className="text-sm font-medium">{isYc ? "Y Combinator" : "Curated"}</p>
              </Card>
            </div>
          </div>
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
                <h3 className="font-semibold flex items-center gap-2 flex-wrap">
                  <Target className="w-4 h-4 text-primary" /> Industry-Specific Use Cases
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {tool.industries.map((industry: string) => (
                    <div key={industry} className="p-4 rounded-md border" data-testid={`use-case-${industry.toLowerCase()}`}>
                      <Badge variant="secondary" className="mb-2">{industry}</Badge>
                      <p className="text-sm text-muted-foreground">
                        {getUseCaseDescription(tool.name, industry)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">No specific use cases listed yet.</p>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      {!isAuthenticated && (
        <Card className="p-6 border-primary/20 bg-primary/5" data-testid="card-tool-cta">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-wrap">
            <Lock className="w-8 h-8 text-primary flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-lg">Unlock Full {tool.name} Insights</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Sign up free to get personalized recommendations, save {tool.name} to your toolkit, compare it with similar {tool.category.toLowerCase()} tools, and receive weekly updates on new AI tools in your industry.
              </p>
            </div>
            <a href="/api/login">
              <Button data-testid="button-tool-cta-register">
                Sign Up Free <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </a>
          </div>
        </Card>
      )}

      {similarTools && similarTools.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Similar {tool.category} Tools</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Explore more AI-powered {tool.category.toLowerCase()} tools similar to {tool.name}. Compare features and find the best fit for your workflow.
          </p>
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
          <div className="mt-4 text-center">
            <Link href={`/tools/category/${tool.category}`}>
              <Button variant="outline" data-testid="button-view-category">
                View all {tool.category} tools <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
