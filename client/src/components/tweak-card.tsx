import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Star, Heart } from "lucide-react";
import type { Tweak, Category } from "@shared/schema";

interface TweakCardProps {
  tweak: Tweak & { category: Category };
  onFavorite?: () => void;
  isFavorited?: boolean;
}

export function TweakCard({ tweak, onFavorite, isFavorited }: TweakCardProps) {
  const riskColors = {
    low: "bg-chart-3/20 text-chart-3 border-chart-3/30",
    medium: "bg-chart-4/20 text-chart-4 border-chart-4/30",
    high: "bg-destructive/20 text-destructive border-destructive/30",
  };

  return (
    <Card
      className="group hover-elevate overflow-hidden transition-all duration-200"
      data-testid={`card-tweak-${tweak.id}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2 mb-2">
          <Badge
            variant="secondary"
            className="rounded-md text-xs font-medium"
            data-testid="badge-category"
          >
            {tweak.category.name}
          </Badge>
          <Badge
            variant="outline"
            className={`rounded-md text-xs ${riskColors[tweak.riskLevel as keyof typeof riskColors] || riskColors.medium}`}
            data-testid="badge-risk"
          >
            {tweak.riskLevel} risk
          </Badge>
        </div>
        <Link href={`/tweak/${tweak.slug}`}>
          <a className="font-semibold text-lg leading-tight hover:text-primary transition-colors line-clamp-2">
            <h3 data-testid="text-tweak-title">
              {tweak.title}
            </h3>
          </a>
        </Link>
      </CardHeader>

      <CardContent className="pb-3">
        <p className="text-sm text-muted-foreground line-clamp-3" data-testid="text-description">
          {tweak.description}
        </p>
      </CardContent>

      <CardFooter className="flex items-center justify-between pt-3 border-t gap-2">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1" data-testid="text-rating">
            <Star className="h-4 w-4 fill-chart-4 text-chart-4" />
            <span className="font-medium">{tweak.averageRating?.toFixed(1) || "0.0"}</span>
            <span className="text-xs">({tweak.ratingCount})</span>
          </div>
          <div className="flex items-center gap-1" data-testid="text-downloads">
            <Download className="h-4 w-4" />
            <span>{tweak.downloadCount}</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {onFavorite && (
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.preventDefault();
                onFavorite();
              }}
              data-testid="button-favorite"
              className="h-8 w-8"
            >
              <Heart
                className={`h-4 w-4 ${isFavorited ? "fill-destructive text-destructive" : ""}`}
              />
            </Button>
          )}
          <Link href={`/tweak/${tweak.slug}`}>
            <a className="no-underline">
              <Button variant="default" size="sm" data-testid="button-view">
                View
              </Button>
            </a>
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
