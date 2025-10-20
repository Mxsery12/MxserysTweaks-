// Storage interface and database implementation
import {
  users,
  categories,
  tweaks,
  ratings,
  comments,
  favorites,
  type User,
  type UpsertUser,
  type Category,
  type InsertCategory,
  type Tweak,
  type InsertTweak,
  type Rating,
  type InsertRating,
  type Comment,
  type InsertComment,
  type Favorite,
  type InsertFavorite,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, ilike, or } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserBio(id: string, bio: string): Promise<User | undefined>;
  getUserStats(userId: string): Promise<any>;

  // Category operations
  getAllCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Tweak operations
  getAllTweaks(filters?: { categoryId?: string; search?: string; sort?: string }): Promise<any[]>;
  getTweakBySlug(slug: string): Promise<any | undefined>;
  getTweakById(id: string): Promise<Tweak | undefined>;
  createTweak(tweak: InsertTweak): Promise<Tweak>;
  getUserTweaks(userId: string): Promise<any[]>;
  incrementDownloadCount(tweakId: string): Promise<void>;
  updateTweakRating(tweakId: string): Promise<void>;

  // Rating operations
  createOrUpdateRating(rating: InsertRating): Promise<Rating>;
  getUserRatingForTweak(userId: string, tweakId: string): Promise<Rating | undefined>;

  // Comment operations
  createComment(comment: InsertComment): Promise<Comment>;
  getTweakComments(tweakId: string): Promise<any[]>;

  // Favorite operations
  createFavorite(favorite: InsertFavorite): Promise<Favorite>;
  deleteFavorite(userId: string, tweakId: string): Promise<void>;
  getUserFavorites(userId: string): Promise<any[]>;
  getUserFavoriteTweakIds(userId: string): Promise<string[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserBio(id: string, bio: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ bio, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getUserStats(userId: string): Promise<any> {
    const [tweakStats] = await db
      .select({
        count: sql<number>`count(*)::int`,
        downloads: sql<number>`coalesce(sum(${tweaks.downloadCount}), 0)::int`,
      })
      .from(tweaks)
      .where(eq(tweaks.authorId, userId));

    const [favoritesCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(favorites)
      .where(eq(favorites.userId, userId));

    return {
      tweaksSubmitted: tweakStats?.count || 0,
      totalDownloads: tweakStats?.downloads || 0,
      favorites: favoritesCount?.count || 0,
    };
  }

  // Category operations
  async getAllCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category;
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  // Tweak operations
  async getAllTweaks(filters?: { categoryId?: string; search?: string; sort?: string }): Promise<any[]> {
    let query = db
      .select({
        id: tweaks.id,
        title: tweaks.title,
        slug: tweaks.slug,
        description: tweaks.description,
        instructions: tweaks.instructions,
        categoryId: tweaks.categoryId,
        authorId: tweaks.authorId,
        scriptContent: tweaks.scriptContent,
        scriptType: tweaks.scriptType,
        compatibility: tweaks.compatibility,
        riskLevel: tweaks.riskLevel,
        downloadCount: tweaks.downloadCount,
        averageRating: tweaks.averageRating,
        ratingCount: tweaks.ratingCount,
        createdAt: tweaks.createdAt,
        updatedAt: tweaks.updatedAt,
        category: categories,
      })
      .from(tweaks)
      .leftJoin(categories, eq(tweaks.categoryId, categories.id));

    const conditions = [];

    if (filters?.categoryId) {
      conditions.push(eq(tweaks.categoryId, filters.categoryId));
    }

    if (filters?.search) {
      conditions.push(
        or(
          ilike(tweaks.title, `%${filters.search}%`),
          ilike(tweaks.description, `%${filters.search}%`)
        )
      );
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    // Apply sorting
    if (filters?.sort === "newest") {
      query = query.orderBy(desc(tweaks.createdAt)) as any;
    } else if (filters?.sort === "rating") {
      query = query.orderBy(desc(tweaks.averageRating)) as any;
    } else {
      // default: popular (by downloads)
      query = query.orderBy(desc(tweaks.downloadCount)) as any;
    }

    return await query;
  }

  async getTweakBySlug(slug: string): Promise<any | undefined> {
    const [tweak] = await db
      .select({
        id: tweaks.id,
        title: tweaks.title,
        slug: tweaks.slug,
        description: tweaks.description,
        instructions: tweaks.instructions,
        categoryId: tweaks.categoryId,
        authorId: tweaks.authorId,
        scriptContent: tweaks.scriptContent,
        scriptType: tweaks.scriptType,
        compatibility: tweaks.compatibility,
        riskLevel: tweaks.riskLevel,
        downloadCount: tweaks.downloadCount,
        averageRating: tweaks.averageRating,
        ratingCount: tweaks.ratingCount,
        createdAt: tweaks.createdAt,
        updatedAt: tweaks.updatedAt,
        category: categories,
        author: users,
      })
      .from(tweaks)
      .leftJoin(categories, eq(tweaks.categoryId, categories.id))
      .leftJoin(users, eq(tweaks.authorId, users.id))
      .where(eq(tweaks.slug, slug));

    return tweak;
  }

  async getTweakById(id: string): Promise<Tweak | undefined> {
    const [tweak] = await db.select().from(tweaks).where(eq(tweaks.id, id));
    return tweak;
  }

  async createTweak(tweakData: InsertTweak): Promise<Tweak> {
    const [tweak] = await db.insert(tweaks).values(tweakData).returning();
    return tweak;
  }

  async getUserTweaks(userId: string): Promise<any[]> {
    return await db
      .select({
        id: tweaks.id,
        title: tweaks.title,
        slug: tweaks.slug,
        description: tweaks.description,
        instructions: tweaks.instructions,
        categoryId: tweaks.categoryId,
        authorId: tweaks.authorId,
        scriptContent: tweaks.scriptContent,
        scriptType: tweaks.scriptType,
        compatibility: tweaks.compatibility,
        riskLevel: tweaks.riskLevel,
        downloadCount: tweaks.downloadCount,
        averageRating: tweaks.averageRating,
        ratingCount: tweaks.ratingCount,
        createdAt: tweaks.createdAt,
        updatedAt: tweaks.updatedAt,
        category: categories,
      })
      .from(tweaks)
      .leftJoin(categories, eq(tweaks.categoryId, categories.id))
      .where(eq(tweaks.authorId, userId))
      .orderBy(desc(tweaks.createdAt));
  }

  async incrementDownloadCount(tweakId: string): Promise<void> {
    await db
      .update(tweaks)
      .set({
        downloadCount: sql`${tweaks.downloadCount} + 1`,
      })
      .where(eq(tweaks.id, tweakId));
  }

  async updateTweakRating(tweakId: string): Promise<void> {
    const [stats] = await db
      .select({
        avgRating: sql<number>`avg(${ratings.rating})`,
        count: sql<number>`count(*)::int`,
      })
      .from(ratings)
      .where(eq(ratings.tweakId, tweakId));

    await db
      .update(tweaks)
      .set({
        averageRating: stats?.avgRating || 0,
        ratingCount: stats?.count || 0,
      })
      .where(eq(tweaks.id, tweakId));
  }

  // Rating operations
  async createOrUpdateRating(ratingData: InsertRating): Promise<Rating> {
    const [rating] = await db
      .insert(ratings)
      .values(ratingData)
      .onConflictDoUpdate({
        target: [ratings.userId, ratings.tweakId],
        set: {
          rating: ratingData.rating,
          updatedAt: new Date(),
        },
      })
      .returning();
    return rating;
  }

  async getUserRatingForTweak(userId: string, tweakId: string): Promise<Rating | undefined> {
    const [rating] = await db
      .select()
      .from(ratings)
      .where(and(eq(ratings.userId, userId), eq(ratings.tweakId, tweakId)));
    return rating;
  }

  // Comment operations
  async createComment(commentData: InsertComment): Promise<Comment> {
    const [comment] = await db.insert(comments).values(commentData).returning();
    return comment;
  }

  async getTweakComments(tweakId: string): Promise<any[]> {
    return await db
      .select({
        id: comments.id,
        tweakId: comments.tweakId,
        userId: comments.userId,
        content: comments.content,
        createdAt: comments.createdAt,
        updatedAt: comments.updatedAt,
        user: users,
      })
      .from(comments)
      .leftJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.tweakId, tweakId))
      .orderBy(desc(comments.createdAt));
  }

  // Favorite operations
  async createFavorite(favoriteData: InsertFavorite): Promise<Favorite> {
    const [favorite] = await db.insert(favorites).values(favoriteData).returning();
    return favorite;
  }

  async deleteFavorite(userId: string, tweakId: string): Promise<void> {
    await db
      .delete(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.tweakId, tweakId)));
  }

  async getUserFavorites(userId: string): Promise<any[]> {
    return await db
      .select({
        id: tweaks.id,
        title: tweaks.title,
        slug: tweaks.slug,
        description: tweaks.description,
        instructions: tweaks.instructions,
        categoryId: tweaks.categoryId,
        authorId: tweaks.authorId,
        scriptContent: tweaks.scriptContent,
        scriptType: tweaks.scriptType,
        compatibility: tweaks.compatibility,
        riskLevel: tweaks.riskLevel,
        downloadCount: tweaks.downloadCount,
        averageRating: tweaks.averageRating,
        ratingCount: tweaks.ratingCount,
        createdAt: tweaks.createdAt,
        updatedAt: tweaks.updatedAt,
        category: categories,
      })
      .from(favorites)
      .leftJoin(tweaks, eq(favorites.tweakId, tweaks.id))
      .leftJoin(categories, eq(tweaks.categoryId, categories.id))
      .where(eq(favorites.userId, userId))
      .orderBy(desc(favorites.createdAt));
  }

  async getUserFavoriteTweakIds(userId: string): Promise<string[]> {
    const favs = await db
      .select({ tweakId: favorites.tweakId })
      .from(favorites)
      .where(eq(favorites.userId, userId));
    return favs.map((f) => f.tweakId);
  }
}

export const storage = new DatabaseStorage();
