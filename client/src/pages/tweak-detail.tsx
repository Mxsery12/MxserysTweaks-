import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { RatingStars } from "@/components/rating-stars";
import { Download, Heart, Star, AlertTriangle, Calendar, User, MessageSquare } from "lucide-react";
import type { Tweak, Category, Comment, Rating, User as UserType } from "@shared/schema";

export default function TweakDetail() {
  const [, params] = useRoute("/tweak/:slug");
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [commentText, setCommentText] = useState("");
  const [userRating, setUserRating] = useState(0);

  // Fetch tweak details
  const { data: tweak, isLoading } = useQuery<
    Tweak & { category: Category; author: UserType }
  >({
    queryKey: ["/api/tweaks", params?.slug],
    enabled: !!params?.slug,
  });

  // Fetch comments
  const { data: comments = [] } = useQuery<(Comment & { user: UserType })[]>({
    queryKey: ["/api/tweaks", params?.slug, "comments"],
    enabled: !!params?.slug,
  });

  // Fetch user's rating
  const { data: myRating } = useQuery<Rating | null>({
    queryKey: ["/api/tweaks", params?.slug, "my-rating"],
    enabled: !!params?.slug && isAuthenticated,
  });

  // Fetch favorites
  const { data: favorites = [] } = useQuery<{ tweakId: string }[]>({
    queryKey: ["/api/favorites"],
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (myRating) {
      setUserRating(myRating.rating);
    }
  }, [myRating]);

  const isFavorited = favorites.some((f) => f.tweakId === tweak?.id);

  // Download mutation
  const downloadMutation = useMutation({
    mutationFn: async () => {
      if (!tweak?.id) return;
      await apiRequest("POST", `/api/tweaks/${tweak.id}/download`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tweaks", params?.slug] });
      toast({
        title: "Download started",
        description: "Your script file is ready",
      });
    },
  });

  // Favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      if (!tweak?.id) return;
      if (isFavorited) {
        await apiRequest("DELETE", `/api/favorites/${tweak.id}`);
      } else {
        await apiRequest("POST", "/api/favorites", { tweakId: tweak.id });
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
      }
    },
  });

  // Rating mutation
  const rateMutation = useMutation({
    mutationFn: async (rating: number) => {
      if (!tweak?.id) return;
      await apiRequest("POST", `/api/tweaks/${tweak.id}/rate`, { rating });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tweaks", params?.slug] });
      queryClient.invalidateQueries({ queryKey: ["/api/tweaks", params?.slug, "my-rating"] });
      toast({
        title: "Rating submitted",
        description: "Thank you for your feedback!",
      });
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
      }
    },
  });

  // Comment mutation
  const commentMutation = useMutation({
    mutationFn: async () => {
      if (!tweak?.id || !commentText.trim()) return;
      await apiRequest("POST", `/api/tweaks/${tweak.id}/comments`, { content: commentText });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tweaks", params?.slug, "comments"] });
      setCommentText("");
      toast({
        title: "Comment posted",
        description: "Your comment has been added",
      });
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
      }
    },
  });

  const handleDownload = () => {
    if (!tweak?.scriptContent || !tweak?.scriptType) return;
    
    const blob = new Blob([tweak.scriptContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tweak.slug}.${tweak.scriptType}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    downloadMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!tweak) {
    return (
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-2xl font-bold mb-4">Tweak not found</h1>
          <Link href="/">
            <a className="no-underline">
              <Button>Go Home</Button>
            </a>
          </Link>
        </div>
      </div>
    );
  }

  const riskColors = {
    low: "bg-chart-3/20 text-chart-3 border-chart-3/30",
    medium: "bg-chart-4/20 text-chart-4 border-chart-4/30",
    high: "bg-destructive/20 text-destructive border-destructive/30",
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" data-testid="badge-category">
                      {tweak.category.name}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={riskColors[tweak.riskLevel as keyof typeof riskColors]}
                      data-testid="badge-risk"
                    >
                      {tweak.riskLevel} risk
                    </Badge>
                  </div>
                  <h1 className="text-4xl font-bold mb-2" data-testid="text-title">
                    {tweak.title}
                  </h1>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      <span data-testid="text-author">
                        {tweak.author.firstName && tweak.author.lastName
                          ? `${tweak.author.firstName} ${tweak.author.lastName}`
                          : tweak.author.email}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(tweak.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                {isAuthenticated && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleFavoriteMutation.mutate()}
                    data-testid="button-favorite"
                  >
                    <Heart
                      className={`h-5 w-5 ${isFavorited ? "fill-destructive text-destructive" : ""}`}
                    />
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 fill-chart-4 text-chart-4" />
                  <span className="font-semibold" data-testid="text-rating">
                    {tweak.averageRating?.toFixed(1) || "0.0"}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    ({tweak.ratingCount} {tweak.ratingCount === 1 ? "rating" : "ratings"})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  <span data-testid="text-downloads">{tweak.downloadCount} downloads</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground leading-relaxed" data-testid="text-description">
                  {tweak.description}
                </p>
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card>
              <CardHeader>
                <CardTitle>Instructions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <div
                    className="whitespace-pre-wrap text-foreground"
                    data-testid="text-instructions"
                  >
                    {tweak.instructions}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Rate this tweak */}
            {isAuthenticated && (
              <Card>
                <CardHeader>
                  <CardTitle>Rate this tweak</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <RatingStars
                      rating={userRating}
                      onRate={(rating) => {
                        setUserRating(rating);
                        rateMutation.mutate(rating);
                      }}
                      size="lg"
                    />
                    {userRating > 0 && (
                      <span className="text-sm text-muted-foreground">
                        Your rating: {userRating}/5
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Comments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Comments ({comments.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {isAuthenticated && (
                  <div className="space-y-2">
                    <Textarea
                      placeholder="Share your thoughts..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      className="min-h-24"
                      data-testid="input-comment"
                    />
                    <Button
                      onClick={() => commentMutation.mutate()}
                      disabled={!commentText.trim() || commentMutation.isPending}
                      data-testid="button-post-comment"
                    >
                      Post Comment
                    </Button>
                  </div>
                )}

                {comments.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8" data-testid="empty-comments">
                    No comments yet. Be the first to share your thoughts!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3" data-testid="comment">
                        <Avatar>
                          <AvatarImage
                            src={comment.user.profileImageUrl || ""}
                            className="object-cover"
                          />
                          <AvatarFallback>
                            {comment.user.firstName?.[0] || comment.user.email?.[0] || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">
                              {comment.user.firstName && comment.user.lastName
                                ? `${comment.user.firstName} ${comment.user.lastName}`
                                : comment.user.email}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(comment.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-foreground">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Download Card */}
            <Card className="sticky top-20">
              <CardContent className="p-6 space-y-4">
                <Button
                  size="lg"
                  className="w-full"
                  onClick={handleDownload}
                  disabled={!tweak.scriptContent}
                  data-testid="button-download"
                >
                  <Download className="h-5 w-5 mr-2" />
                  Download {tweak.scriptType?.toUpperCase()}
                </Button>

                {tweak.riskLevel === "high" && (
                  <div className="flex gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-lg">
                    <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-destructive">High Risk</p>
                      <p className="text-xs text-destructive/90">
                        Make sure to create a system restore point before applying this tweak.
                      </p>
                    </div>
                  </div>
                )}

                {tweak.compatibility && tweak.compatibility.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Compatible with:</h4>
                    <div className="flex flex-wrap gap-2">
                      {tweak.compatibility.map((comp) => (
                        <Badge key={comp} variant="outline" className="text-xs">
                          {comp}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Author Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">About the Author</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage
                      src={tweak.author.profileImageUrl || ""}
                      className="object-cover"
                    />
                    <AvatarFallback>
                      {tweak.author.firstName?.[0] || tweak.author.email?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">
                      {tweak.author.firstName && tweak.author.lastName
                        ? `${tweak.author.firstName} ${tweak.author.lastName}`
                        : tweak.author.email}
                    </p>
                    {tweak.author.bio && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {tweak.author.bio}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
