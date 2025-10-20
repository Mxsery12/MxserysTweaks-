import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { TweakCard } from "@/components/tweak-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart, FileText, Plus } from "lucide-react";
import type { Tweak, Category } from "@shared/schema";

export default function Dashboard() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: myTweaks = [], isLoading: tweaksLoading } = useQuery<
    (Tweak & { category: Category })[]
  >({
    queryKey: ["/api/users/my-tweaks"],
    enabled: isAuthenticated,
  });

  const { data: favorites = [], isLoading: favoritesLoading } = useQuery<
    (Tweak & { category: Category })[]
  >({
    queryKey: ["/api/users/favorites"],
    enabled: isAuthenticated,
  });

  if (authLoading) {
    return <div className="min-h-screen" />;
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2" data-testid="text-page-title">
              My Dashboard
            </h1>
            <p className="text-lg text-muted-foreground">
              Manage your tweaks and favorites
            </p>
          </div>
          <Link href="/submit">
            <a className="no-underline">
              <Button data-testid="button-submit-tweak">
                <Plus className="h-4 w-4 mr-2" />
                Submit Tweak
              </Button>
            </a>
          </Link>
        </div>

        <Tabs defaultValue="submissions" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="submissions" data-testid="tab-submissions">
              <FileText className="h-4 w-4 mr-2" />
              My Submissions
            </TabsTrigger>
            <TabsTrigger value="favorites" data-testid="tab-favorites">
              <Heart className="h-4 w-4 mr-2" />
              Favorites
            </TabsTrigger>
          </TabsList>

          <TabsContent value="submissions">
            <Card>
              <CardHeader>
                <CardTitle>Your Submitted Tweaks</CardTitle>
              </CardHeader>
              <CardContent>
                {tweaksLoading ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-64" />
                    ))}
                  </div>
                ) : myTweaks.length === 0 ? (
                  <div className="text-center py-12" data-testid="empty-submissions">
                    <div className="h-20 w-20 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                      <FileText className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No tweaks yet</h3>
                    <p className="text-muted-foreground mb-6">
                      You haven't submitted any tweaks. Share your knowledge with the community!
                    </p>
                    <Link href="/submit">
                      <a className="no-underline">
                        <Button data-testid="button-submit-first">
                          <Plus className="h-4 w-4 mr-2" />
                          Submit Your First Tweak
                        </Button>
                      </a>
                    </Link>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {myTweaks.map((tweak) => (
                      <TweakCard key={tweak.id} tweak={tweak} />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="favorites">
            <Card>
              <CardHeader>
                <CardTitle>Your Favorite Tweaks</CardTitle>
              </CardHeader>
              <CardContent>
                {favoritesLoading ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-64" />
                    ))}
                  </div>
                ) : favorites.length === 0 ? (
                  <div className="text-center py-12" data-testid="empty-favorites">
                    <div className="h-20 w-20 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                      <Heart className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No favorites yet</h3>
                    <p className="text-muted-foreground mb-6">
                      Start exploring tweaks and save your favorites for easy access!
                    </p>
                    <Link href="/">
                      <a className="no-underline">
                        <Button variant="outline" data-testid="button-browse">
                          Browse Tweaks
                        </Button>
                      </a>
                    </Link>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {favorites.map((tweak) => (
                      <TweakCard key={tweak.id} tweak={tweak} isFavorited={true} />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
