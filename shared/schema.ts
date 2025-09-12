import { sql, relations } from "drizzle-orm";
import {
  index,
  uniqueIndex,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const sources = pgTable("sources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  url: varchar("url").notNull(),
  type: varchar("type", { enum: ["rss", "api"] }).notNull(),
  isActive: boolean("is_active").default(true),
  trustScore: integer("trust_score").default(5), // 1-10 scale
  isSystemSource: boolean("is_system_source").default(true), // system vs user-owned
  ownerId: varchar("owner_id").references(() => users.id), // null for system sources
  createdAt: timestamp("created_at").defaultNow(),
});

export const userSourcePreferences = pgTable("user_source_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  sourceId: varchar("source_id").references(() => sources.id).notNull(),
  isEnabled: boolean("is_enabled").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  // Unique constraint to prevent duplicate preferences for the same user-source pair
  uniqueIndex("unique_user_source").on(table.userId, table.sourceId)
]);

export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  topics: text("topics").array().default([]),
  keywords: text("keywords").array().default([]),
  regions: text("regions").array().default([]),
  excludedSources: text("excluded_sources").array().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const articles = pgTable("articles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  summary: text("summary"),
  content: text("content"),
  url: varchar("url").notNull().unique(),
  sourceId: varchar("source_id").references(() => sources.id),
  topic: varchar("topic"),
  publishedAt: timestamp("published_at"),
  fetchedAt: timestamp("fetched_at").defaultNow(),
  isActive: boolean("is_active").default(true),
});

export const userArticleActions = pgTable("user_article_actions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  articleId: varchar("article_id").references(() => articles.id).notNull(),
  action: varchar("action", { enum: ["viewed", "saved", "dismissed", "elaborated"] }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const elaborations = pgTable("elaborations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  articleId: varchar("article_id").references(() => articles.id).notNull(),
  summary: text("summary").notNull(),
  keyTakeaways: text("key_takeaways").array().default([]),
  whyItMatters: text("why_it_matters"),
  citations: jsonb("citations"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const qnaResponses = pgTable("qna_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  articleId: varchar("article_id").references(() => articles.id).notNull(),
  responses: jsonb("responses").notNull(), // {question: string, answer: string}[]
  createdAt: timestamp("created_at").defaultNow(),
});

export const drafts = pgTable("drafts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  articleId: varchar("article_id").references(() => articles.id),
  platform: varchar("platform", { enum: ["linkedin", "substack"] }).notNull(),
  content: text("content").notNull(),
  title: varchar("title"),
  template: varchar("template"),
  version: integer("version").default(1),
  isPublished: boolean("is_published").default(false),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const roundups = pgTable("roundups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  articleIds: text("article_ids").array().default([]),
  period: varchar("period", { enum: ["daily", "weekly", "monthly"] }).notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  isPublished: boolean("is_published").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  preferences: many(userPreferences),
  sourcePreferences: many(userSourcePreferences),
  ownedSources: many(sources),
  actions: many(userArticleActions),
  elaborations: many(elaborations),
  qnaResponses: many(qnaResponses),
  drafts: many(drafts),
  roundups: many(roundups),
}));

export const sourcesRelations = relations(sources, ({ one, many }) => ({
  owner: one(users, {
    fields: [sources.ownerId],
    references: [users.id],
  }),
  articles: many(articles),
  userPreferences: many(userSourcePreferences),
}));

export const userSourcePreferencesRelations = relations(userSourcePreferences, ({ one }) => ({
  user: one(users, {
    fields: [userSourcePreferences.userId],
    references: [users.id],
  }),
  source: one(sources, {
    fields: [userSourcePreferences.sourceId],
    references: [sources.id],
  }),
}));

export const articlesRelations = relations(articles, ({ one, many }) => ({
  source: one(sources, {
    fields: [articles.sourceId],
    references: [sources.id],
  }),
  actions: many(userArticleActions),
  elaborations: many(elaborations),
  qnaResponses: many(qnaResponses),
  drafts: many(drafts),
}));

export const userPreferencesRelations = relations(userPreferences, ({ one }) => ({
  user: one(users, {
    fields: [userPreferences.userId],
    references: [users.id],
  }),
}));

export const elaborationsRelations = relations(elaborations, ({ one }) => ({
  user: one(users, {
    fields: [elaborations.userId],
    references: [users.id],
  }),
  article: one(articles, {
    fields: [elaborations.articleId],
    references: [articles.id],
  }),
}));

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertSource = typeof sources.$inferInsert;
export type Source = typeof sources.$inferSelect;
export type InsertUserSourcePreferences = typeof userSourcePreferences.$inferInsert;
export type UserSourcePreferences = typeof userSourcePreferences.$inferSelect;
export type InsertUserPreferences = typeof userPreferences.$inferInsert;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertArticle = typeof articles.$inferInsert;
export type Article = typeof articles.$inferSelect;
export type InsertUserArticleAction = typeof userArticleActions.$inferInsert;
export type UserArticleAction = typeof userArticleActions.$inferSelect;
export type InsertElaboration = typeof elaborations.$inferInsert;
export type Elaboration = typeof elaborations.$inferSelect;
export type InsertQnaResponse = typeof qnaResponses.$inferInsert;
export type QnaResponse = typeof qnaResponses.$inferSelect;
export type InsertDraft = typeof drafts.$inferInsert;
export type Draft = typeof drafts.$inferSelect;
export type InsertRoundup = typeof roundups.$inferInsert;
export type Roundup = typeof roundups.$inferSelect;

// Zod schemas
export const insertSourceSchema = createInsertSchema(sources).omit({ id: true, createdAt: true });
export const insertUserSourcePreferencesSchema = createInsertSchema(userSourcePreferences).omit({ id: true, createdAt: true, updatedAt: true });
export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({ id: true, createdAt: true, updatedAt: true });
export const insertArticleSchema = createInsertSchema(articles).omit({ id: true, fetchedAt: true });
export const insertUserArticleActionSchema = createInsertSchema(userArticleActions).omit({ id: true, createdAt: true });
export const insertElaborationSchema = createInsertSchema(elaborations).omit({ id: true, createdAt: true });
export const insertQnaResponseSchema = createInsertSchema(qnaResponses).omit({ id: true, createdAt: true });
export const insertDraftSchema = createInsertSchema(drafts).omit({ id: true, createdAt: true, updatedAt: true });
export const insertRoundupSchema = createInsertSchema(roundups).omit({ id: true, createdAt: true });
