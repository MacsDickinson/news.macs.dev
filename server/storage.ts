import {
  users,
  sources,
  articles,
  userPreferences,
  userSourcePreferences,
  userArticleActions,
  elaborations,
  qnaResponses,
  drafts,
  roundups,
  type User,
  type UpsertUser,
  type Source,
  type InsertSource,
  type UserSourcePreferences,
  type InsertUserSourcePreferences,
  type Article,
  type InsertArticle,
  type UserPreferences,
  type InsertUserPreferences,
  type UserArticleAction,
  type InsertUserArticleAction,
  type Elaboration,
  type InsertElaboration,
  type QnaResponse,
  type InsertQnaResponse,
  type Draft,
  type InsertDraft,
  type Roundup,
  type InsertRoundup,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, inArray, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Source operations (system-wide)
  getAllSources(): Promise<Source[]>;
  getSystemSources(): Promise<Source[]>;
  createSystemSource(source: InsertSource): Promise<Source>;

  // User source preferences
  getUserSources(userId: string): Promise<(Source & { isEnabled: boolean })[]>;
  getUserSourcePreference(userId: string, sourceId: string): Promise<UserSourcePreferences | undefined>;
  setUserSourcePreference(preferences: InsertUserSourcePreferences): Promise<UserSourcePreferences>;
  getUserOwnedSources(userId: string): Promise<Source[]>;
  createUserSource(userId: string, source: InsertSource): Promise<Source>;
  updateUserSource(userId: string, sourceId: string, updates: Partial<InsertSource>): Promise<Source>;
  deleteUserSource(userId: string, sourceId: string): Promise<void>;

  // Article operations
  getArticles(limit?: number, offset?: number): Promise<Article[]>;
  getArticlesByUser(userId: string, limit?: number, offset?: number): Promise<Article[]>;
  createArticle(article: InsertArticle): Promise<Article>;
  getArticleById(id: string): Promise<Article | undefined>;

  // User preferences
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  upsertUserPreferences(preferences: InsertUserPreferences): Promise<UserPreferences>;

  // User actions
  createUserAction(action: InsertUserArticleAction): Promise<UserArticleAction>;
  getUserActions(userId: string, articleId?: string): Promise<UserArticleAction[]>;
  getUserSavedArticles(userId: string): Promise<Article[]>;

  // Elaborations
  createElaboration(elaboration: InsertElaboration): Promise<Elaboration>;
  getElaboration(userId: string, articleId: string): Promise<Elaboration | undefined>;

  // Q&A Responses
  createQnaResponse(response: InsertQnaResponse): Promise<QnaResponse>;
  getQnaResponse(userId: string, articleId: string): Promise<QnaResponse | undefined>;

  // Drafts
  createDraft(draft: InsertDraft): Promise<Draft>;
  getUserDrafts(userId: string): Promise<Draft[]>;
  getDraft(id: string): Promise<Draft | undefined>;
  updateDraft(id: string, updates: Partial<InsertDraft>): Promise<Draft>;
  deleteDraft(id: string): Promise<void>;

  // Roundups
  createRoundup(roundup: InsertRoundup): Promise<Roundup>;
  getUserRoundups(userId: string): Promise<Roundup[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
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

  // Source operations (system-wide)
  async getAllSources(): Promise<Source[]> {
    return await db.select().from(sources).orderBy(sources.name);
  }

  async getSystemSources(): Promise<Source[]> {
    return await db.select().from(sources).where(eq(sources.isSystemSource, true)).orderBy(sources.name);
  }

  async createSystemSource(source: InsertSource): Promise<Source> {
    const [newSource] = await db.insert(sources).values({
      ...source,
      isSystemSource: true,
      ownerId: null,
    }).returning();
    return newSource;
  }

  // User source preferences
  async getUserSources(userId: string): Promise<(Source & { isEnabled: boolean })[]> {
    const result = await db
      .select({
        id: sources.id,
        name: sources.name,
        url: sources.url,
        type: sources.type,
        isActive: sources.isActive,
        trustScore: sources.trustScore,
        isSystemSource: sources.isSystemSource,
        ownerId: sources.ownerId,
        createdAt: sources.createdAt,
        isEnabled: sql<boolean>`COALESCE(${userSourcePreferences.isEnabled}, true)`,
      })
      .from(sources)
      .leftJoin(
        userSourcePreferences,
        and(
          eq(userSourcePreferences.sourceId, sources.id),
          eq(userSourcePreferences.userId, userId)
        )
      )
      .where(and(
        eq(sources.isActive, true),
        // Only show system sources OR sources owned by this user
        or(
          eq(sources.isSystemSource, true),
          eq(sources.ownerId, userId)
        )
      ))
      .orderBy(sources.name);
    
    return result;
  }

  async getUserSourcePreference(userId: string, sourceId: string): Promise<UserSourcePreferences | undefined> {
    const [preference] = await db
      .select()
      .from(userSourcePreferences)
      .where(
        and(
          eq(userSourcePreferences.userId, userId),
          eq(userSourcePreferences.sourceId, sourceId)
        )
      );
    return preference;
  }

  async setUserSourcePreference(preferences: InsertUserSourcePreferences): Promise<UserSourcePreferences> {
    const [result] = await db
      .insert(userSourcePreferences)
      .values(preferences)
      .onConflictDoUpdate({
        target: [userSourcePreferences.userId, userSourcePreferences.sourceId],
        set: {
          isEnabled: preferences.isEnabled,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  }

  async getUserOwnedSources(userId: string): Promise<Source[]> {
    return await db
      .select()
      .from(sources)
      .where(
        and(
          eq(sources.ownerId, userId),
          eq(sources.isSystemSource, false)
        )
      )
      .orderBy(sources.name);
  }

  async createUserSource(userId: string, source: InsertSource): Promise<Source> {
    const [newSource] = await db.insert(sources).values({
      ...source,
      ownerId: userId,
      isSystemSource: false,
    }).returning();
    return newSource;
  }

  async updateUserSource(userId: string, sourceId: string, updates: Partial<InsertSource>): Promise<Source> {
    const [updatedSource] = await db
      .update(sources)
      .set(updates)
      .where(
        and(
          eq(sources.id, sourceId),
          eq(sources.ownerId, userId),
          eq(sources.isSystemSource, false)
        )
      )
      .returning();
    return updatedSource;
  }

  async deleteUserSource(userId: string, sourceId: string): Promise<void> {
    await db
      .delete(sources)
      .where(
        and(
          eq(sources.id, sourceId),
          eq(sources.ownerId, userId),
          eq(sources.isSystemSource, false)
        )
      );
  }

  // Article operations
  async getArticles(limit = 50, offset = 0): Promise<Article[]> {
    return await db
      .select()
      .from(articles)
      .where(eq(articles.isActive, true))
      .orderBy(desc(articles.publishedAt))
      .limit(limit)
      .offset(offset);
  }

  async getArticlesByUser(userId: string, limit = 50, offset = 0): Promise<Article[]> {
    // Get articles with user's preferences applied (simplified for MVP)
    return await db
      .select()
      .from(articles)
      .where(eq(articles.isActive, true))
      .orderBy(desc(articles.publishedAt))
      .limit(limit)
      .offset(offset);
  }

  async createArticle(article: InsertArticle): Promise<Article> {
    const [newArticle] = await db.insert(articles).values(article).returning();
    return newArticle;
  }

  async getArticleById(id: string): Promise<Article | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.id, id));
    return article;
  }

  // User preferences
  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    const [preferences] = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId));
    return preferences;
  }

  async upsertUserPreferences(preferences: InsertUserPreferences): Promise<UserPreferences> {
    const [result] = await db
      .insert(userPreferences)
      .values(preferences)
      .onConflictDoUpdate({
        target: userPreferences.userId,
        set: {
          ...preferences,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  }

  // User actions
  async createUserAction(action: InsertUserArticleAction): Promise<UserArticleAction> {
    const [newAction] = await db.insert(userArticleActions).values(action).returning();
    return newAction;
  }

  async getUserActions(userId: string, articleId?: string): Promise<UserArticleAction[]> {
    const conditions = [eq(userArticleActions.userId, userId)];
    if (articleId) {
      conditions.push(eq(userArticleActions.articleId, articleId));
    }
    
    return await db
      .select()
      .from(userArticleActions)
      .where(and(...conditions))
      .orderBy(desc(userArticleActions.createdAt));
  }

  async getUserSavedArticles(userId: string): Promise<Article[]> {
    return await db
      .select({
        id: articles.id,
        title: articles.title,
        summary: articles.summary,
        content: articles.content,
        url: articles.url,
        sourceId: articles.sourceId,
        topic: articles.topic,
        publishedAt: articles.publishedAt,
        fetchedAt: articles.fetchedAt,
        isActive: articles.isActive,
      })
      .from(articles)
      .innerJoin(
        userArticleActions,
        and(
          eq(userArticleActions.articleId, articles.id),
          eq(userArticleActions.userId, userId),
          eq(userArticleActions.action, "saved")
        )
      )
      .orderBy(desc(userArticleActions.createdAt));
  }

  // Elaborations
  async createElaboration(elaboration: InsertElaboration): Promise<Elaboration> {
    const [newElaboration] = await db.insert(elaborations).values(elaboration).returning();
    return newElaboration;
  }

  async getElaboration(userId: string, articleId: string): Promise<Elaboration | undefined> {
    const [elaboration] = await db
      .select()
      .from(elaborations)
      .where(and(eq(elaborations.userId, userId), eq(elaborations.articleId, articleId)));
    return elaboration;
  }

  // Q&A Responses
  async createQnaResponse(response: InsertQnaResponse): Promise<QnaResponse> {
    const [newResponse] = await db.insert(qnaResponses).values(response).returning();
    return newResponse;
  }

  async getQnaResponse(userId: string, articleId: string): Promise<QnaResponse | undefined> {
    const [response] = await db
      .select()
      .from(qnaResponses)
      .where(and(eq(qnaResponses.userId, userId), eq(qnaResponses.articleId, articleId)));
    return response;
  }

  // Drafts
  async createDraft(draft: InsertDraft): Promise<Draft> {
    const [newDraft] = await db.insert(drafts).values(draft).returning();
    return newDraft;
  }

  async getUserDrafts(userId: string): Promise<Draft[]> {
    return await db
      .select()
      .from(drafts)
      .where(eq(drafts.userId, userId))
      .orderBy(desc(drafts.updatedAt));
  }

  async getDraft(id: string): Promise<Draft | undefined> {
    const [draft] = await db.select().from(drafts).where(eq(drafts.id, id));
    return draft;
  }

  async updateDraft(id: string, updates: Partial<InsertDraft>): Promise<Draft> {
    const [updatedDraft] = await db
      .update(drafts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(drafts.id, id))
      .returning();
    return updatedDraft;
  }

  async deleteDraft(id: string): Promise<void> {
    await db.delete(drafts).where(eq(drafts.id, id));
  }

  // Roundups
  async createRoundup(roundup: InsertRoundup): Promise<Roundup> {
    const [newRoundup] = await db.insert(roundups).values(roundup).returning();
    return newRoundup;
  }

  async getUserRoundups(userId: string): Promise<Roundup[]> {
    return await db
      .select()
      .from(roundups)
      .where(eq(roundups.userId, userId))
      .orderBy(desc(roundups.createdAt));
  }
}

export const storage = new DatabaseStorage();
