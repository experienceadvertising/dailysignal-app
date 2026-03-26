import { useState, useEffect, useCallback, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { ToolCard } from "@/components/tool-card";
import { useAuth } from "@/hooks/use-auth";
import type { Tool } from "@shared/schema";
import { Search, X, SlidersHorizontal, ChevronLeft, ChevronRight, RefreshCw, Layers } from "lucide-react";
import { Link } from "wouter";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SEOHead } from "@/components/seo-head";


const categories = ["Content", "Design", "Productivity", "Analytics", "Development", "Marketing"];
const pricingOptions = ["free", "freemium", "paid"];
const difficultyOptions = ["beginner", "intermediate", "advanced"];
const ycBatches = [
  "Spring 2026", "Winter 2026", "Fall 2025", "Summer 2025", "Spring 2025", "Winter 2025",
  "Fall 2024", "Summer 2024", "Winter 2024",
  "Summer 2023", "Winter 2023",
];
const ITEMS_PER_PAGE = 12;

const sortOptions = [
  { value: "relevance", label: "Relevance" },
  { value: "newest", label: "Newest First" },
  { value: "name", label: "Name A-Z" },
  { value: "team_size", label: "Team Size" },
];

function FilterPanel({
  selectedCategories,
  setSelectedCategories,
  selectedPricing,
  setSelectedPricing,
  selectedDifficulty,
  setSelectedDifficulty,
  selectedSource,
  setSelectedSource,
  selectedBatch,
  setSelectedBatch,
}: {
  selectedCategories: string[];
  setSelectedCategories: (v: string[]) => void;
  selectedPricing: string[];
  setSelectedPricing: (v: string[]) => void;
  selectedDifficulty: string[];
  setSelectedDifficulty: (v: string[]) => void;
  selectedSource: string;
  setSelectedSource: (v: string) => void;
  selectedBatch: string;
  setSelectedBatch: (v: string) => void;
}) {
  const clearAll = () => {
    setSelectedCategories([]);
    setSelectedPricing([]);
    setSelectedDifficulty([]);
    setSelectedSource("");
    setSelectedBatch("");
  };

  const hasFilters = selectedCategories.length > 0 || selectedPricing.length > 0 || selectedDifficulty.length > 0 || selectedSource !== "" || selectedBatch !== "";

  const toggleItem = (arr: string[], item: string, setter: (v: string[]) => void) => {
    setter(arr.includes(item) ? arr.filter((a) => a !== item) : [...arr, item]);
  };

  return (
    <div className="space-y-6">
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clearAll} className="w-full justify-start" data-testid="button-clear-filters">
          <X className="w-4 h-4 mr-1.5" /> Clear all filters
        </Button>
      )}

      <div>
        <h3 className="font-semibold text-sm mb-3">Category</h3>
        <div className="space-y-2.5">
          {categories.map((cat) => (
            <label key={cat} className="flex items-center gap-2.5 cursor-pointer text-sm" data-testid={`filter-category-${cat.toLowerCase()}`}>
              <Checkbox
                checked={selectedCategories.includes(cat)}
                onCheckedChange={() => toggleItem(selectedCategories, cat, setSelectedCategories)}
              />
              {cat}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-sm mb-3">Pricing</h3>
        <div className="space-y-2.5">
          {pricingOptions.map((p) => (
            <label key={p} className="flex items-center gap-2.5 cursor-pointer text-sm capitalize" data-testid={`filter-pricing-${p}`}>
              <Checkbox
                checked={selectedPricing.includes(p)}
                onCheckedChange={() => toggleItem(selectedPricing, p, setSelectedPricing)}
              />
              {p}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-sm mb-3">Difficulty</h3>
        <div className="space-y-2.5">
          {difficultyOptions.map((d) => (
            <label key={d} className="flex items-center gap-2.5 cursor-pointer text-sm capitalize" data-testid={`filter-difficulty-${d}`}>
              <Checkbox
                checked={selectedDifficulty.includes(d)}
                onCheckedChange={() => toggleItem(selectedDifficulty, d, setSelectedDifficulty)}
              />
              {d}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-sm mb-3">Source</h3>
        <div className="space-y-2.5">
          <label className="flex items-center gap-2.5 cursor-pointer text-sm" data-testid="filter-source-all">
            <Checkbox
              checked={selectedSource === ""}
              onCheckedChange={() => setSelectedSource("")}
            />
            All Sources
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer text-sm" data-testid="filter-source-yc">
            <Checkbox
              checked={selectedSource === "yc"}
              onCheckedChange={() => setSelectedSource(selectedSource === "yc" ? "" : "yc")}
            />
            <span className="flex items-center gap-1.5">
              Y Combinator
              <span className="text-xs px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 font-medium">YC</span>
            </span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer text-sm" data-testid="filter-source-manual">
            <Checkbox
              checked={selectedSource === "manual"}
              onCheckedChange={() => setSelectedSource(selectedSource === "manual" ? "" : "manual")}
            />
            Curated
          </label>
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-sm mb-3">YC Batch</h3>
        <div className="space-y-2.5">
          {ycBatches.map((batch) => (
            <label key={batch} className="flex items-center gap-2.5 cursor-pointer text-sm" data-testid={`filter-batch-${batch.toLowerCase()}`}>
              <Checkbox
                checked={selectedBatch === batch}
                onCheckedChange={() => setSelectedBatch(selectedBatch === batch ? "" : batch)}
              />
              <span className="flex items-center gap-1.5">
                {batch}
                <span className="text-xs px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 font-medium">YC</span>
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

function formatSyncTime(dateStr: string | null): string {
  if (!dateStr) return "Never";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export default function ToolsDirectoryPage() {
  const { isAuthenticated } = useAuth();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPricing, setSelectedPricing] = useState<string[]>([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string[]>([]);
  const [selectedSource, setSelectedSource] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [page, setPage] = useState(1);
  const resultsRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => { setPage(1); }, [debouncedSearch, selectedCategories, selectedPricing, selectedDifficulty, selectedSource, selectedBatch, sortBy]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [page, debouncedSearch, selectedCategories, selectedPricing, selectedDifficulty, selectedSource, selectedBatch, sortBy]);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (selectedCategories.length) params.set("category", selectedCategories.join(","));
    if (selectedPricing.length) params.set("pricing", selectedPricing.join(","));
    if (selectedDifficulty.length) params.set("difficulty", selectedDifficulty.join(","));
    if (selectedSource) params.set("source", selectedSource);
    if (selectedBatch) params.set("batch", selectedBatch);
    if (sortBy && sortBy !== "relevance") params.set("sort", sortBy);
    params.set("page", String(page));
    params.set("limit", String(ITEMS_PER_PAGE));
    return params.toString();
  }, [debouncedSearch, selectedCategories, selectedPricing, selectedDifficulty, selectedSource, selectedBatch, sortBy, page]);

  const { data, isLoading } = useQuery<{ tools: Tool[]; total: number }>({
    queryKey: ["/api/tools", buildQueryString()],
    queryFn: async () => {
      const res = await fetch(`/api/tools?${buildQueryString()}`);
      if (!res.ok) throw new Error("Failed to fetch tools");
      return res.json();
    },
  });

  const { data: syncStatus } = useQuery<{
    lastSyncAt: string | null;
    lastSyncResult: string | null;
    isSyncing: boolean;
    toolCount: number;
  }>({
    queryKey: ["/api/sync/status"],
    refetchInterval: 30000,
  });

  const { data: bookmarkedIds } = useQuery<string[]>({
    queryKey: ["/api/bookmarks"],
    enabled: isAuthenticated,
  });

  const tools = data?.tools ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "AI Tool Directory - Compare the Best AI Tools",
    description: "Browse and compare 1,482+ curated AI tools across productivity, design, development, marketing, analytics, and content creation. Filter by pricing, difficulty, and Y Combinator batch.",
    url: typeof window !== "undefined" ? `${window.location.origin}/tools` : "https://dailysignal.app/tools",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: total,
      itemListElement: tools.slice(0, 10).map((tool, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: tool.name,
        url: typeof window !== "undefined" ? `${window.location.origin}/tools/${tool.slug}` : `https://dailysignal.app/tools/${tool.slug}`,
      })),
    },
  };

  return (
    <div className="space-y-6">
      <SEOHead
        title="AI Tool Directory 2026 - 1,482+ Tools, Tips & Strategies for Productivity"
        description="Browse 1,482+ curated AI tools with tips and strategies to make you more productive and efficient. Filter by category, pricing, and difficulty. Find the perfect AI tool for your workflow — updated daily."
        keywords="AI tool directory, AI tools list, best AI tools 2026, compare AI tools, AI software directory, Y Combinator AI startups, AI productivity tools, AI design tools, AI development tools, AI marketing tools, free AI tools, AI tool comparison, ChatGPT alternatives, AI for business"
        ogImage="/images/og-tools.png"
        canonicalPath="/tools"
        jsonLd={[itemListJsonLd, {
          "@context": "https://schema.org",
          "@type": "WebSite",
          url: "https://dailysignal.app/tools",
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: "https://dailysignal.app/tools?search={search_term_string}",
            },
            "query-input": "required name=search_term_string",
          },
        }]}
      />
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">AI Tool Directory</h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Browse and compare the best AI tools for productivity, design, development, marketing, analytics, and content creation. Filter by category, pricing, difficulty level, or Y Combinator batch to find the perfect tool for your workflow.
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {syncStatus && (
            <div className="flex items-center gap-2" data-testid="status-sync">
              <Badge variant="outline" className="text-xs gap-1.5" data-testid="badge-tool-count">
                {syncStatus.toolCount} tools
              </Badge>
              <Badge variant="secondary" className="text-xs gap-1.5" data-testid="badge-yc-powered">
                <span className="px-1 py-0.5 rounded bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 font-medium text-[10px]">YC</span>
                Powered by Y Combinator data
              </Badge>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground" data-testid="text-sync-status">
                <RefreshCw className={`w-3 h-3 ${syncStatus.isSyncing ? "animate-spin" : ""}`} />
                <span>{syncStatus.isSyncing ? "Syncing..." : `Updated ${formatSyncTime(syncStatus.lastSyncAt)}`}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div ref={resultsRef} className="flex items-center gap-3 flex-wrap scroll-mt-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search tools..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search-tools"
          />
        </div>
        <Select value={sortBy} onValueChange={setSortBy} data-testid="select-sort">
          <SelectTrigger className="w-[160px]" data-testid="select-sort-trigger">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value} data-testid={`select-sort-${opt.value}`}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="lg:hidden" data-testid="button-mobile-filters">
              <SlidersHorizontal className="w-4 h-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              <FilterPanel
                selectedCategories={selectedCategories}
                setSelectedCategories={setSelectedCategories}
                selectedPricing={selectedPricing}
                setSelectedPricing={setSelectedPricing}
                selectedDifficulty={selectedDifficulty}
                setSelectedDifficulty={setSelectedDifficulty}
                selectedSource={selectedSource}
                setSelectedSource={setSelectedSource}
                selectedBatch={selectedBatch}
                setSelectedBatch={setSelectedBatch}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex gap-6">
        <div className="hidden lg:block w-56 flex-shrink-0">
          <Card className="p-5 sticky top-24">
            <h2 className="font-semibold mb-4">Filters</h2>
            <FilterPanel
              selectedCategories={selectedCategories}
              setSelectedCategories={setSelectedCategories}
              selectedPricing={selectedPricing}
              setSelectedPricing={setSelectedPricing}
              selectedDifficulty={selectedDifficulty}
              setSelectedDifficulty={setSelectedDifficulty}
              selectedSource={selectedSource}
              setSelectedSource={setSelectedSource}
              selectedBatch={selectedBatch}
              setSelectedBatch={setSelectedBatch}
            />
          </Card>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
            <p className="text-sm text-muted-foreground" data-testid="text-results-count">
              {total} tool{total !== 1 ? "s" : ""} found
            </p>
            {(selectedCategories.length > 0 || selectedPricing.length > 0 || selectedDifficulty.length > 0 || selectedSource || selectedBatch) && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {[...selectedCategories, ...selectedPricing, ...selectedDifficulty].map((f) => (
                  <Badge key={f} variant="secondary" className="text-xs capitalize">{f}</Badge>
                ))}
                {selectedSource && (
                  <Badge variant="secondary" className="text-xs">{selectedSource === "yc" ? "Y Combinator" : "Curated"}</Badge>
                )}
                {selectedBatch && (
                  <Badge variant="secondary" className="text-xs" data-testid="badge-active-batch">Batch: {selectedBatch}</Badge>
                )}
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="p-5 animate-pulse">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-md bg-muted" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-muted rounded w-24" />
                      <div className="h-3 bg-muted rounded w-16" />
                    </div>
                  </div>
                  <div className="h-3 bg-muted rounded w-full mt-2" />
                  <div className="h-3 bg-muted rounded w-3/4 mt-1.5" />
                </Card>
              ))}
            </div>
          ) : tools.length === 0 ? (
            <Card className="p-12 text-center">
              <Search className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-1">No tools found</h3>
              <p className="text-muted-foreground text-sm">Try adjusting your search or filters.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {tools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  showBookmark={isAuthenticated}
                  isBookmarked={bookmarkedIds?.includes(tool.id) ?? false}
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <Button
                variant="outline"
                size="icon"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-muted-foreground px-3">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="icon"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                data-testid="button-next-page"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 pt-8 border-t">
        <h2 className="text-lg font-bold mb-3 flex items-center gap-2 flex-wrap">
          <Layers className="w-5 h-5 text-primary" />
          Browse AI Tools by Category
        </h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-3xl">
          Explore AI tools organized by category. Whether you need AI-powered productivity automation, intelligent design generation, code assistants, marketing optimization, data analytics, or content creation — each category page features detailed descriptions, curated picks, and expert insights.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat) => (
            <Link key={cat} href={`/tools/category/${cat}`}>
              <Card className="p-3 hover-elevate cursor-pointer text-center" data-testid={`link-browse-category-${cat.toLowerCase()}`}>
                <p className="text-sm font-medium">{cat}</p>
                <p className="text-xs text-muted-foreground">AI Tools</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 pt-8 border-t" data-testid="section-about-directory">
        <h2 className="text-lg font-bold mb-3">About the DailySignal AI Tool Directory</h2>
        <div className="text-sm text-muted-foreground space-y-3 max-w-3xl leading-relaxed">
          <p>
            The DailySignal.app AI Tool Directory is one of the most comprehensive collections of artificial intelligence tools available online. Our directory combines hand-curated selections of the best AI tools with data from Y Combinator's company portfolio, automatically synced every 24 hours to ensure you always have access to the latest AI startups and established platforms.
          </p>
          <p>
            Every tool in our directory is categorized by use case (Productivity, Design, Development, Marketing, Analytics, Content), pricing model (Free, Freemium, Paid), and difficulty level (Beginner, Intermediate, Advanced). This makes it easy to find the right AI tool whether you're a solo entrepreneur looking for free AI tools, a developer searching for the best AI coding assistants, or an enterprise team evaluating AI analytics platforms.
          </p>
          <p>
            Unlike generic software directories, DailySignal.app is built specifically for AI tools and delivers personalized recommendations. Sign up free to get tool suggestions matched to your industry, skill level, and goals — plus daily or weekly email digests with the latest AI discoveries.
          </p>
        </div>
      </div>
    </div>
  );
}
