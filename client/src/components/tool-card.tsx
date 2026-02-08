import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { Link } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Tool } from "@shared/schema";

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

interface ToolCardProps {
  tool: Tool;
  showBookmark?: boolean;
  isBookmarked?: boolean;
}

export function ToolCard({ tool, showBookmark = false, isBookmarked = false }: ToolCardProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/bookmarks", { toolId: tool.id });
    },
    onMutate: async () => {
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
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
  });

  return (
    <Link href={`/tools/${tool.slug}`} className="block h-full" data-testid={`link-tool-${tool.slug}`}>
      <Card className="p-5 hover-elevate h-full flex flex-col cursor-pointer" data-testid={`card-tool-${tool.slug}`}>
        <div className="flex items-start gap-3 mb-3">
          <div className="flex-shrink-0">
            <img
              src={tool.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(tool.name)}&size=80&background=6366f1&color=fff&bold=true`}
              alt={tool.name}
              className="w-10 h-10 rounded-md object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold truncate" data-testid={`text-tool-name-${tool.slug}`}>
              {tool.name}
            </h3>
            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
              <Badge variant="secondary" className="text-xs">{tool.category}</Badge>
              {tool.pricingType && (
                <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${pricingColors[tool.pricingType] || ""}`}>
                  {tool.pricingType}
                </span>
              )}
              {tool.source === "yc" && (
                <span className="text-xs px-2 py-0.5 rounded-md font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`badge-yc-${tool.slug}`}>
                  YC {tool.ycBatch}
                </span>
              )}
            </div>
          </div>
          {showBookmark && (
            <Button
              size="icon"
              variant="ghost"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); bookmarkMutation.mutate(); }}
              data-testid={`button-bookmark-${tool.slug}`}
            >
              {isBookmarked ? (
                <BookmarkCheck className="w-4 h-4 text-primary" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed flex-1">{tool.descriptionShort}</p>
        {tool.difficultyLevel && (
          <div className="mt-3">
            <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${difficultyColors[tool.difficultyLevel] || ""}`}>
              {tool.difficultyLevel}
            </span>
          </div>
        )}
      </Card>
    </Link>
  );
}
