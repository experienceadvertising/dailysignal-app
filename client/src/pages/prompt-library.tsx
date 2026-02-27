import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { SEOHead } from "@/components/seo-head";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Search, Copy, Heart, ArrowLeft, Tag, Zap, BookOpen, Check } from "lucide-react";
import { apiRequest, queryClient as qc } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Prompt } from "@shared/schema";

const difficultyStyles: Record<string, string> = {
  beginner: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  intermediate: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  advanced: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

const categoryColors: Record<string, string> = {
  "Writing": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  "Marketing": "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  "Coding": "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  "Business": "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  "Education": "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
  "Design": "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
  "Data": "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  "Productivity": "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
  "Research": "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  "Creative": "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/30 dark:text-fuchsia-400",
};

function getCategoryStyle(category: string) {
  return categoryColors[category] || "bg-muted text-muted-foreground";
}

function renderPromptContent(content: string) {
  const parts = content.split(/({{[^}]+}})/g);
  return parts.map((part, i) => {
    if (part.startsWith("{{") && part.endsWith("}}")) {
      return (
        <span key={i} className="text-blue-400 font-medium">
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function PromptListing() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeDifficulty, setActiveDifficulty] = useState("all");
  const [limit, setLimit] = useState(20);

  const searchParams = new URLSearchParams();
  if (searchQuery) searchParams.set("search", searchQuery);
  if (activeCategory !== "all") searchParams.set("category", activeCategory);
  if (activeDifficulty !== "all") searchParams.set("difficulty", activeDifficulty);
  searchParams.set("limit", String(limit));
  searchParams.set("offset", "0");

  const { data: promptsData, isLoading } = useQuery<{ prompts: Prompt[]; total: number }>({
    queryKey: ["/api/prompts", `?${searchParams.toString()}`],
  });

  const { data: categories } = useQuery<{ category: string; count: number }[]>({
    queryKey: ["/api/prompts/categories"],
  });

  const { data: favorites } = useQuery<string[]>({
    queryKey: ["/api/prompt-favorites"],
    enabled: !!user,
  });

  const favoriteMutation = useMutation({
    mutationFn: async (promptId: string) => {
      await apiRequest("POST", `/api/prompts/${promptId}/favorite`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prompt-favorites"] });
    },
  });

  const prompts = promptsData?.prompts || [];
  const total = promptsData?.total || 0;
  const difficulties = ["all", "beginner", "intermediate", "advanced"];

  return (
    <div className="max-w-5xl mx-auto">
      <SEOHead title="50+ Ready-to-Use AI Prompt Templates" description="Browse our curated library of 50+ expert-crafted AI prompt templates for writing, marketing, coding, business, and more. Copy any prompt with one click and get better results from ChatGPT, Claude, and Gemini." keywords="AI prompts, ChatGPT prompts, prompt templates, AI prompt library, prompt engineering templates, Claude prompts, Gemini prompts, free AI prompts" ogImage="/images/og-prompts.png" canonicalPath="/prompts" />
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <BookOpen className="w-7 h-7 text-primary" />
          <h1 className="text-2xl font-bold" data-testid="text-prompt-library-title">
            AI Prompt Library
          </h1>
        </div>
        <p className="text-muted-foreground" data-testid="text-prompt-library-subtitle">
          Ready-to-use prompts for every AI tool and use case. Copy, customize, and get results.
        </p>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search prompts..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setLimit(20);
          }}
          className="pl-10"
          data-testid="input-search-prompts"
        />
      </div>

      <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-2 flex-nowrap">
        <Button
          variant={activeCategory === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => { setActiveCategory("all"); setLimit(20); }}
          className="flex-shrink-0"
          data-testid="button-category-all"
        >
          All
        </Button>
        {categories?.map((cat) => (
          <Button
            key={cat.category}
            variant={activeCategory === cat.category ? "default" : "outline"}
            size="sm"
            onClick={() => { setActiveCategory(cat.category); setLimit(20); }}
            className="flex-shrink-0"
            data-testid={`button-category-${cat.category.toLowerCase().replace(/\s+/g, "-")}`}
          >
            {cat.category} ({cat.count})
          </Button>
        ))}
      </div>

      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {difficulties.map((d) => (
          <Badge
            key={d}
            variant={activeDifficulty === d ? "default" : "outline"}
            className={`cursor-pointer ${activeDifficulty === d ? "" : ""}`}
            onClick={() => { setActiveDifficulty(d); setLimit(20); }}
            data-testid={`button-difficulty-${d}`}
          >
            {d === "all" ? "All" : d.charAt(0).toUpperCase() + d.slice(1)}
          </Badge>
        ))}
      </div>

      <p className="text-sm text-muted-foreground mb-4" data-testid="text-prompts-count">
        {total} prompt{total !== 1 ? "s" : ""} found
      </p>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="p-5">
              <Skeleton className="h-5 w-3/4 mb-3" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3 mb-4" />
              <Skeleton className="h-8 w-full" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prompts.map((prompt) => {
            const isFavorited = favorites?.includes(prompt.id);
            return (
              <Card
                key={prompt.id}
                className="p-5 flex flex-col cursor-pointer hover-elevate"
                onClick={() => navigate(`/prompts/${prompt.slug}`)}
                data-testid={`card-prompt-${prompt.slug}`}
              >
                <div className="flex items-start justify-between gap-2 mb-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge
                      className={`text-xs no-default-hover-elevate no-default-active-elevate ${getCategoryStyle(prompt.category)}`}
                      data-testid={`badge-category-${prompt.slug}`}
                    >
                      {prompt.category}
                    </Badge>
                    <Badge
                      className={`text-xs no-default-hover-elevate no-default-active-elevate ${difficultyStyles[prompt.difficulty] || ""}`}
                      data-testid={`badge-difficulty-${prompt.slug}`}
                    >
                      {prompt.difficulty.charAt(0).toUpperCase() + prompt.difficulty.slice(1)}
                    </Badge>
                  </div>
                  {user && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="flex-shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        favoriteMutation.mutate(prompt.id);
                      }}
                      data-testid={`button-favorite-${prompt.slug}`}
                    >
                      <Heart
                        className={`w-4 h-4 ${isFavorited ? "fill-red-500 text-red-500" : ""}`}
                      />
                    </Button>
                  )}
                </div>

                <h3 className="font-semibold text-base mb-1" data-testid={`text-prompt-title-${prompt.slug}`}>
                  {prompt.title}
                </h3>

                {prompt.tool && (
                  <Badge variant="outline" className="text-xs mb-2 w-fit no-default-hover-elevate no-default-active-elevate" data-testid={`badge-tool-${prompt.slug}`}>
                    <Zap className="w-3 h-3 mr-1" />
                    {prompt.tool}
                  </Badge>
                )}

                <p className="text-sm text-muted-foreground mb-3 line-clamp-2 flex-1" data-testid={`text-prompt-desc-${prompt.slug}`}>
                  {prompt.description}
                </p>

                {prompt.tags && prompt.tags.length > 0 && (
                  <div className="flex items-center gap-1 flex-wrap">
                    {prompt.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {prompt.tags.length > 3 && (
                      <span className="text-xs text-muted-foreground">+{prompt.tags.length - 3}</span>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {!isLoading && prompts.length === 0 && (
        <div className="text-center py-12 text-muted-foreground" data-testid="text-no-prompts">
          No prompts found matching your filters.
        </div>
      )}

      {!isLoading && prompts.length < total && (
        <div className="flex justify-center mt-8">
          <Button
            variant="outline"
            onClick={() => setLimit((prev) => prev + 20)}
            data-testid="button-load-more"
          >
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}

function PromptDetail() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);

  const [isDetailRoute, detailParams] = useRoute("/prompts/:slug");
  const slug = detailParams?.slug;

  const { data: prompt, isLoading } = useQuery<Prompt>({
    queryKey: ["/api/prompts", slug],
    enabled: !!slug,
  });

  const { data: favorites } = useQuery<string[]>({
    queryKey: ["/api/prompt-favorites"],
    enabled: !!user,
  });

  const { data: relatedData } = useQuery<{ prompts: Prompt[]; total: number }>({
    queryKey: ["/api/prompts", `?category=${prompt?.category || ""}&limit=4`],
    enabled: !!prompt?.category,
  });

  const favoriteMutation = useMutation({
    mutationFn: async (promptId: string) => {
      await apiRequest("POST", `/api/prompts/${promptId}/favorite`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prompt-favorites"] });
    },
  });

  const handleCopy = async () => {
    if (!prompt) return;
    try {
      await navigator.clipboard.writeText(prompt.content);
      setCopied(true);
      toast({ title: "Copied!", description: "Prompt copied to clipboard." });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Failed to copy", description: "Please try selecting and copying manually.", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto">
        <Skeleton className="h-8 w-32 mb-4" />
        <Skeleton className="h-10 w-3/4 mb-4" />
        <Skeleton className="h-6 w-full mb-2" />
        <Skeleton className="h-6 w-2/3 mb-6" />
        <Skeleton className="h-64 w-full mb-4" />
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Prompt not found.</p>
        <Button variant="outline" onClick={() => navigate("/prompts")} className="mt-4" data-testid="button-back-prompts-empty">
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to Prompts
        </Button>
      </div>
    );
  }

  const isFavorited = favorites?.includes(prompt.id);
  const relatedPrompts = relatedData?.prompts?.filter((p) => p.id !== prompt.id).slice(0, 4) || [];

  return (
    <div className="max-w-3xl mx-auto">
      {prompt && (
        <SEOHead
          title={prompt.title}
          description={prompt.description}
          canonicalPath={`/prompts/${prompt.slug}`}
          ogImage="/images/og-prompts.png"
          keywords={prompt.tags?.join(", ")}
        />
      )}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate("/prompts")}
        className="mb-4"
        data-testid="button-back-prompts"
      >
        <ArrowLeft className="w-4 h-4 mr-1.5" />
        Back to Prompts
      </Button>

      <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-4 flex-wrap" data-testid="breadcrumb-prompt">
        <button onClick={() => navigate("/prompts")} className="hover-elevate rounded-md px-1" data-testid="breadcrumb-prompts-link">
          Prompts
        </button>
        <span>/</span>
        <button
          onClick={() => navigate(`/prompts?category=${prompt.category}`)}
          className="hover-elevate rounded-md px-1"
          data-testid="breadcrumb-category-link"
        >
          {prompt.category}
        </button>
        <span>/</span>
        <span className="text-foreground">{prompt.title}</span>
      </div>

      <div className="flex items-start justify-between gap-4 mb-4 flex-wrap">
        <h1 className="text-2xl font-bold" data-testid="text-prompt-detail-title">
          {prompt.title}
        </h1>
        {user && (
          <Button
            size="icon"
            variant="ghost"
            onClick={() => favoriteMutation.mutate(prompt.id)}
            data-testid="button-favorite-detail"
          >
            <Heart className={`w-5 h-5 ${isFavorited ? "fill-red-500 text-red-500" : ""}`} />
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <Badge className={`no-default-hover-elevate no-default-active-elevate ${getCategoryStyle(prompt.category)}`} data-testid="badge-detail-category">
          {prompt.category}
        </Badge>
        <Badge className={`no-default-hover-elevate no-default-active-elevate ${difficultyStyles[prompt.difficulty] || ""}`} data-testid="badge-detail-difficulty">
          {prompt.difficulty.charAt(0).toUpperCase() + prompt.difficulty.slice(1)}
        </Badge>
        {prompt.tool && (
          <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate" data-testid="badge-detail-tool">
            <Zap className="w-3 h-3 mr-1" />
            {prompt.tool}
          </Badge>
        )}
      </div>

      <p className="text-muted-foreground mb-6" data-testid="text-prompt-detail-description">
        {prompt.description}
      </p>

      <div className="relative mb-6">
        <div className="bg-slate-900 dark:bg-slate-950 rounded-md p-6 pr-16 text-slate-100 text-sm leading-relaxed whitespace-pre-wrap font-mono" data-testid="block-prompt-content">
          {renderPromptContent(prompt.content)}
        </div>
        <Button
          size="icon"
          variant="ghost"
          onClick={handleCopy}
          className="absolute top-3 right-3 text-slate-300"
          data-testid="button-copy-prompt"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </Button>
      </div>

      {prompt.exampleOutput && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2" data-testid="text-example-output-heading">
            <Zap className="w-5 h-5" />
            Example Output
          </h2>
          <Card className="p-5">
            <p className="text-sm text-muted-foreground whitespace-pre-wrap" data-testid="text-example-output">
              {prompt.exampleOutput}
            </p>
          </Card>
        </div>
      )}

      {prompt.useCases && prompt.useCases.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2" data-testid="text-use-cases-heading">
            <BookOpen className="w-5 h-5" />
            Use Cases
          </h2>
          <ul className="space-y-2">
            {prompt.useCases.map((useCase, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground" data-testid={`text-use-case-${i}`}>
                <Check className="w-4 h-4 mt-0.5 text-green-500 flex-shrink-0" />
                {useCase}
              </li>
            ))}
          </ul>
        </div>
      )}

      {prompt.tags && prompt.tags.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2" data-testid="text-tags-heading">
            <Tag className="w-5 h-5" />
            Tags
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            {prompt.tags.map((tag) => (
              <Badge key={tag} variant="secondary" data-testid={`badge-tag-${tag.toLowerCase().replace(/\s+/g, "-")}`}>
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {relatedPrompts.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3" data-testid="text-related-heading">
            Related Prompts
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {relatedPrompts.map((rp) => (
              <Card
                key={rp.id}
                className="p-4 cursor-pointer hover-elevate"
                onClick={() => navigate(`/prompts/${rp.slug}`)}
                data-testid={`card-related-${rp.slug}`}
              >
                <h3 className="font-semibold text-sm mb-1">{rp.title}</h3>
                <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                  <Badge className={`text-xs no-default-hover-elevate no-default-active-elevate ${difficultyStyles[rp.difficulty] || ""}`}>
                    {rp.difficulty.charAt(0).toUpperCase() + rp.difficulty.slice(1)}
                  </Badge>
                  {rp.tool && (
                    <Badge variant="outline" className="text-xs no-default-hover-elevate no-default-active-elevate">
                      {rp.tool}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{rp.description}</p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function PromptLibraryPage() {
  const [isDetailRoute] = useRoute("/prompts/:slug");

  if (isDetailRoute) {
    return <PromptDetail />;
  }

  return <PromptListing />;
}
