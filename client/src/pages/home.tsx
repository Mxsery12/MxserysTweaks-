import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { TweakCard } from "@/components/tweak-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Tweak, Category } from "@shared/schema";

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("popular");

  // Fetch categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  // Fetch tweaks
  const { data: tweaks = [], isLoading } = useQuery<(Tweak & { category: Category })[]>({
    queryKey: ["/api/tweaks", { search: searchQuery, category: selectedCategory, sort: sortBy }],
  });

  // Fetch user favorites
  const { data: favorites = [] } = useQuery<{ tweakId: string }[]>({
    queryKey: ["/api/favorites"],
  });

  const favoriteTweakIds = new Set(favorites.map((f) => f.tweakId));

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async (tweakId: string) => {
      const isFavorited = favoriteTweakIds.has(tweakId);
      if (isFavorited) {
        await apiRequest("DELETE", `/api/favorites/${tweakId}`);
      } else {
        await apiRequest("POST", "/api/favorites", { tweakId });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update favorite",
        variant: "destructive",
      });
    },
  });

  const filteredTweaks = tweaks.filter((tweak) => {
    const matchesSearch =
      !searchQuery ||
      tweak.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tweak.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || tweak.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="text-page-title">
            Browse Tweaks
          </h1>
          <p className="text-lg text-muted-foreground">
            Discover optimization tweaks to boost your PC performance
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search tweaks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-category">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-sort">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">Most Popular</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Active Filters */}
          {(searchQuery || selectedCategory !== "all") && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-muted-foreground">Active filters:</span>
              {searchQuery && (
                <Badge
                  variant="secondary"
                  className="gap-1 cursor-pointer hover-elevate"
                  onClick={() => setSearchQuery("")}
                  data-testid="badge-filter-search"
                >
                  Search: {searchQuery}
                  <X className="h-3 w-3" />
                </Badge>
              )}
              {selectedCategory !== "all" && (
                <Badge
                  variant="secondary"
                  className="gap-1 cursor-pointer hover-elevate"
                  onClick={() => setSelectedCategory("all")}
                  data-testid="badge-filter-category"
                >
                  {categories.find((c) => c.id === selectedCategory)?.name}
                  <X className="h-3 w-3" />
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Tweaks Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-48 w-full rounded-lg" />
              </div>
            ))}
          </div>
        ) : filteredTweaks.length === 0 ? (
          <div className="text-center py-20" data-testid="empty-state">
            <div className="max-w-md mx-auto">
              <div className="h-24 w-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
                <Search className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-semibold mb-2">No tweaks found</h3>
              <p className="text-muted-foreground mb-6">
                Try adjusting your filters or search query to find what you're looking for.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTweaks.map((tweak) => (
              <TweakCard
                key={tweak.id}
                tweak={tweak}
                isFavorited={favoriteTweakIds.has(tweak.id)}
                onFavorite={() => toggleFavoriteMutation.mutate(tweak.id)}
              />
            ))}
          </div>
        )}

        {/* Results Count */}
        {!isLoading && filteredTweaks.length > 0 && (
          <div className="mt-8 text-center text-sm text-muted-foreground">
            Showing {filteredTweaks.length} {filteredTweaks.length === 1 ? "tweak" : "tweaks"}
          </div>
        )}
      </div>
    </div>
  );
}
