import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertTweakSchema, insertRatingSchema, insertCommentSchema } from "@shared/schema";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware setup
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User routes
  app.patch("/api/users/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { bio } = req.body;

      const user = await storage.updateUserBio(userId, bio);
      res.json(user);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.get("/api/users/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/users/my-tweaks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tweaks = await storage.getUserTweaks(userId);
      res.json(tweaks);
    } catch (error) {
      console.error("Error fetching user tweaks:", error);
      res.status(500).json({ message: "Failed to fetch tweaks" });
    }
  });

  app.get("/api/users/favorites", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const favorites = await storage.getUserFavorites(userId);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  // Category routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getAllCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Tweak routes
  app.get("/api/tweaks", async (req, res) => {
    try {
      const { search, category, sort } = req.query;
      const filters = {
        search: search as string | undefined,
        categoryId: category as string | undefined,
        sort: sort as string | undefined,
      };
      const tweaks = await storage.getAllTweaks(filters);
      res.json(tweaks);
    } catch (error) {
      console.error("Error fetching tweaks:", error);
      res.status(500).json({ message: "Failed to fetch tweaks" });
    }
  });

  app.get("/api/tweaks/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const tweak = await storage.getTweakBySlug(slug);
      if (!tweak) {
        return res.status(404).json({ message: "Tweak not found" });
      }
      res.json(tweak);
    } catch (error) {
      console.error("Error fetching tweak:", error);
      res.status(500).json({ message: "Failed to fetch tweak" });
    }
  });

  app.post("/api/tweaks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tweakData = insertTweakSchema.parse(req.body);

      const slug = slugify(tweakData.title);

      const tweak = await storage.createTweak({
        ...tweakData,
        slug,
        authorId: userId,
      });

      res.json(tweak);
    } catch (error: any) {
      console.error("Error creating tweak:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid tweak data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create tweak" });
    }
  });

  app.post("/api/tweaks/:id/download", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.incrementDownloadCount(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error incrementing download count:", error);
      res.status(500).json({ message: "Failed to track download" });
    }
  });

  // Rating routes
  app.post("/api/tweaks/:id/rate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id: tweakId } = req.params;
      const { rating } = insertRatingSchema.parse({ ...req.body, tweakId, userId });

      await storage.createOrUpdateRating({
        userId,
        tweakId,
        rating,
      });

      await storage.updateTweakRating(tweakId);

      res.json({ success: true });
    } catch (error: any) {
      console.error("Error rating tweak:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid rating data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to rate tweak" });
    }
  });

  app.get("/api/tweaks/:slug/my-rating", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { slug } = req.params;

      const tweak = await storage.getTweakBySlug(slug);
      if (!tweak) {
        return res.status(404).json({ message: "Tweak not found" });
      }

      const rating = await storage.getUserRatingForTweak(userId, tweak.id);
      res.json(rating || null);
    } catch (error) {
      console.error("Error fetching user rating:", error);
      res.status(500).json({ message: "Failed to fetch rating" });
    }
  });

  // Comment routes
  app.get("/api/tweaks/:slug/comments", async (req, res) => {
    try {
      const { slug } = req.params;

      const tweak = await storage.getTweakBySlug(slug);
      if (!tweak) {
        return res.status(404).json({ message: "Tweak not found" });
      }

      const comments = await storage.getTweakComments(tweak.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post("/api/tweaks/:id/comments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id: tweakId } = req.params;
      const { content } = insertCommentSchema.parse({ ...req.body, tweakId, userId });

      const comment = await storage.createComment({
        userId,
        tweakId,
        content,
      });

      res.json(comment);
    } catch (error: any) {
      console.error("Error creating comment:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid comment data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Favorite routes
  app.get("/api/favorites", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tweakIds = await storage.getUserFavoriteTweakIds(userId);
      res.json(tweakIds.map((id) => ({ tweakId: id })));
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  app.post("/api/favorites", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { tweakId } = req.body;

      const favorite = await storage.createFavorite({
        userId,
        tweakId,
      });

      res.json(favorite);
    } catch (error) {
      console.error("Error creating favorite:", error);
      res.status(500).json({ message: "Failed to create favorite" });
    }
  });

  app.delete("/api/favorites/:tweakId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { tweakId } = req.params;

      await storage.deleteFavorite(userId, tweakId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting favorite:", error);
      res.status(500).json({ message: "Failed to delete favorite" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
