import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Zap, Shield, Users, TrendingUp, Download, Star } from "lucide-react";
import heroImage from "@assets/generated_images/Tech_hero_background_image_29862781.png";

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
        {/* Background Image with Dark Gradient Overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-background/95 via-background/90 to-background" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 container mx-auto px-4 py-20 text-center">
          <div className="max-w-4xl mx-auto space-y-6">
            <h1
              className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight"
              data-testid="text-hero-title"
            >
              Optimize Your PC
              <span className="block mt-2 bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
                With Community Tweaks
              </span>
            </h1>
            <p
              className="text-xl md:text-2xl text-foreground/90 max-w-2xl mx-auto"
              data-testid="text-hero-subtitle"
            >
              Discover free optimization tweaks for gaming, performance, and privacy. Join thousands
              of users boosting their system performance.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
              <Button
                variant="default"
                size="lg"
                onClick={() => (window.location.href = "/api/login")}
                data-testid="button-get-started"
                className="text-lg px-8 py-6 shadow-lg"
              >
                Get Started Free
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => {
                  document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
                }}
                data-testid="button-learn-more"
                className="text-lg px-8 py-6 bg-background/50 backdrop-blur-sm"
              >
                Learn More
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-12 text-sm text-foreground/70">
              <div className="flex items-center gap-2" data-testid="stat-users">
                <Users className="h-5 w-5 text-primary" />
                <span>1000+ Active Users</span>
              </div>
              <div className="flex items-center gap-2" data-testid="stat-tweaks">
                <Zap className="h-5 w-5 text-chart-2" />
                <span>500+ Tweaks</span>
              </div>
              <div className="flex items-center gap-2" data-testid="stat-open-source">
                <Shield className="h-5 w-5 text-chart-3" />
                <span>Community Verified</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-features-title">
              Why Mxserys Tweaks?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              The most comprehensive platform for PC optimization with community-driven content
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            <Card className="border-border/50 hover-elevate" data-testid="card-feature-performance">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Performance Boost</h3>
                <p className="text-muted-foreground">
                  Carefully curated tweaks to maximize your system's performance for gaming,
                  productivity, and everyday use.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/50 hover-elevate" data-testid="card-feature-community">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-chart-2/10 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-chart-2" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Community Driven</h3>
                <p className="text-muted-foreground">
                  Share your tweaks, rate others' submissions, and contribute to the growing library
                  of optimizations.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/50 hover-elevate" data-testid="card-feature-safe">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-chart-3/10 flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-chart-3" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Safe & Tested</h3>
                <p className="text-muted-foreground">
                  All tweaks are rated by the community with clear risk levels and compatibility
                  information.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/50 hover-elevate" data-testid="card-feature-easy">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-chart-4/10 flex items-center justify-center mb-4">
                  <Download className="h-6 w-6 text-chart-4" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Easy to Apply</h3>
                <p className="text-muted-foreground">
                  Download ready-to-use scripts (.bat, .reg, .ps1) with step-by-step instructions
                  for each tweak.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/50 hover-elevate" data-testid="card-feature-categories">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Organized Categories</h3>
                <p className="text-muted-foreground">
                  Browse tweaks by category: Gaming, Performance, Privacy, and System optimizations.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/50 hover-elevate" data-testid="card-feature-ratings">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-chart-4/10 flex items-center justify-center mb-4">
                  <Star className="h-6 w-6 text-chart-4" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Ratings & Reviews</h3>
                <p className="text-muted-foreground">
                  See what others think before applying a tweak. Read comments and check ratings from
                  real users.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="bg-gradient-to-br from-primary/10 to-chart-2/10 border-primary/20">
            <CardContent className="p-12 text-center">
              <h2
                className="text-3xl md:text-4xl font-bold mb-4"
                data-testid="text-cta-title"
              >
                Ready to Optimize Your PC?
              </h2>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                Join the community today and start applying free optimization tweaks to boost your
                system performance.
              </p>
              <Button
                variant="default"
                size="lg"
                onClick={() => (window.location.href = "/api/login")}
                data-testid="button-cta-join"
                className="text-lg px-8 py-6 shadow-lg"
              >
                Join Now - It's Free
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
