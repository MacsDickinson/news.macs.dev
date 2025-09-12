import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { openaiService } from "./services/openai";
import { newsService } from "./services/newsService";
import { insertUserPreferencesSchema, insertUserArticleActionSchema, insertQnaResponseSchema, insertSourceSchema, insertUserSourcePreferencesSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User preferences
  app.get('/api/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = await storage.getUserPreferences(userId);
      res.json(preferences);
    } catch (error) {
      console.error("Error fetching preferences:", error);
      res.status(500).json({ message: "Failed to fetch preferences" });
    }
  });

  app.post('/api/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertUserPreferencesSchema.parse({ ...req.body, userId });
      const preferences = await storage.upsertUserPreferences(validatedData);
      res.json(preferences);
    } catch (error) {
      console.error("Error updating preferences:", error);
      res.status(500).json({ message: "Failed to update preferences" });
    }
  });

  // News feed
  app.get('/api/articles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const articles = await storage.getArticlesByUser(userId, limit, offset);
      
      // Get user actions for these articles
      const articleIds = articles.map(a => a.id);
      const userActions = await Promise.all(
        articleIds.map(id => storage.getUserActions(userId, id))
      );
      
      // Combine articles with user action status
      const articlesWithActions = articles.map((article, index) => ({
        ...article,
        userActions: userActions[index],
      }));
      
      res.json(articlesWithActions);
    } catch (error) {
      console.error("Error fetching articles:", error);
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  // Article actions (save, dismiss, etc.)
  app.post('/api/articles/:articleId/actions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { articleId } = req.params;
      const { action } = req.body;
      
      const validatedData = insertUserArticleActionSchema.parse({
        userId,
        articleId,
        action,
      });
      
      const userAction = await storage.createUserAction(validatedData);
      res.json(userAction);
    } catch (error) {
      console.error("Error creating user action:", error);
      res.status(500).json({ message: "Failed to create action" });
    }
  });

  // Saved articles
  app.get('/api/saved-articles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const savedArticles = await storage.getUserSavedArticles(userId);
      res.json(savedArticles);
    } catch (error) {
      console.error("Error fetching saved articles:", error);
      res.status(500).json({ message: "Failed to fetch saved articles" });
    }
  });

  // Article elaboration
  app.post('/api/articles/:articleId/elaborate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { articleId } = req.params;
      
      // Check if elaboration already exists
      const existingElaboration = await storage.getElaboration(userId, articleId);
      if (existingElaboration) {
        return res.json(existingElaboration);
      }
      
      // Get article
      const article = await storage.getArticleById(articleId);
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }
      
      // Generate elaboration using OpenAI
      const elaborationData = await openaiService.generateElaboration(article);
      
      // Save elaboration
      const elaboration = await storage.createElaboration({
        userId,
        articleId,
        ...elaborationData,
      });
      
      // Track user action
      await storage.createUserAction({
        userId,
        articleId,
        action: "elaborated",
      });
      
      res.json(elaboration);
    } catch (error) {
      console.error("Error creating elaboration:", error);
      res.status(500).json({ message: "Failed to create elaboration" });
    }
  });

  // Get elaboration
  app.get('/api/articles/:articleId/elaborate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { articleId } = req.params;
      
      const elaboration = await storage.getElaboration(userId, articleId);
      if (!elaboration) {
        return res.status(404).json({ message: "Elaboration not found" });
      }
      
      res.json(elaboration);
    } catch (error) {
      console.error("Error fetching elaboration:", error);
      res.status(500).json({ message: "Failed to fetch elaboration" });
    }
  });

  // Q&A responses
  app.post('/api/articles/:articleId/qna', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { articleId } = req.params;
      const { responses } = req.body;
      
      const validatedData = insertQnaResponseSchema.parse({
        userId,
        articleId,
        responses,
      });
      
      const qnaResponse = await storage.createQnaResponse(validatedData);
      res.json(qnaResponse);
    } catch (error) {
      console.error("Error saving Q&A responses:", error);
      res.status(500).json({ message: "Failed to save responses" });
    }
  });

  // Generate draft
  app.post('/api/articles/:articleId/draft', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { articleId } = req.params;
      const { platform, template, customInstructions } = req.body;
      
      // Get article
      const article = await storage.getArticleById(articleId);
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }
      
      // Get elaboration and Q&A responses
      const elaboration = await storage.getElaboration(userId, articleId);
      const qnaResponse = await storage.getQnaResponse(userId, articleId);
      
      // Generate draft using OpenAI
      const draftContent = await openaiService.generateDraft({
        article,
        elaboration,
        qnaResponse,
        platform,
        template,
        customInstructions,
      });
      
      // Save draft
      const draft = await storage.createDraft({
        userId,
        articleId,
        platform,
        content: draftContent.content,
        title: draftContent.title,
        template,
      });
      
      res.json(draft);
    } catch (error) {
      console.error("Error generating draft:", error);
      res.status(500).json({ message: "Failed to generate draft" });
    }
  });

  // Drafts management
  app.get('/api/drafts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const drafts = await storage.getUserDrafts(userId);
      res.json(drafts);
    } catch (error) {
      console.error("Error fetching drafts:", error);
      res.status(500).json({ message: "Failed to fetch drafts" });
    }
  });

  app.put('/api/drafts/:draftId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { draftId } = req.params;
      const updates = req.body;

      // Get existing draft to verify ownership
      const existingDraft = await storage.getDraft(draftId);
      if (!existingDraft) {
        return res.status(404).json({ message: "Draft not found" });
      }

      // Ensure user owns this draft
      if (existingDraft.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const draft = await storage.updateDraft(draftId, updates);
      res.json(draft);
    } catch (error) {
      console.error("Error updating draft:", error);
      res.status(500).json({ message: "Failed to update draft" });
    }
  });

  // DELETE draft
  app.delete('/api/drafts/:draftId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { draftId } = req.params;

      // Get existing draft to verify ownership
      const existingDraft = await storage.getDraft(draftId);
      if (!existingDraft) {
        return res.status(404).json({ message: "Draft not found" });
      }

      // Ensure user owns this draft
      if (existingDraft.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      await storage.deleteDraft(draftId);
      res.json({ message: "Draft deleted successfully" });
    } catch (error) {
      console.error("Error deleting draft:", error);
      res.status(500).json({ message: "Failed to delete draft" });
    }
  });

  // Weekly roundup
  app.post('/api/roundup', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { period = 'weekly' } = req.body;
      
      // Get saved articles for the period
      const savedArticles = await storage.getUserSavedArticles(userId);
      
      // Generate roundup using OpenAI
      const roundupData = await openaiService.generateRoundup(savedArticles, period);
      
      const endDate = new Date();
      const startDate = new Date();
      if (period === 'weekly') {
        startDate.setDate(endDate.getDate() - 7);
      } else if (period === 'monthly') {
        startDate.setMonth(endDate.getMonth() - 1);
      } else {
        startDate.setDate(endDate.getDate() - 1);
      }
      
      const roundup = await storage.createRoundup({
        userId,
        title: roundupData.title,
        content: roundupData.content,
        articleIds: savedArticles.map(a => a.id),
        period: period as any,
        startDate,
        endDate,
      });
      
      res.json(roundup);
    } catch (error) {
      console.error("Error generating roundup:", error);
      res.status(500).json({ message: "Failed to generate roundup" });
    }
  });

  // GET user's roundup history
  app.get('/api/roundups', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const roundups = await storage.getUserRoundups(userId);
      res.json(roundups);
    } catch (error) {
      console.error("Error fetching roundups:", error);
      res.status(500).json({ message: "Failed to fetch roundups" });
    }
  });

  // User-scoped source management
  app.get('/api/sources', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sources = await storage.getUserSources(userId);
      res.json(sources);
    } catch (error) {
      console.error("Error fetching user sources:", error);
      res.status(500).json({ message: "Failed to fetch sources" });
    }
  });

  // Get system sources (for admin/reference)
  app.get('/api/system-sources', isAuthenticated, async (req: any, res) => {
    try {
      const sources = await storage.getSystemSources();
      res.json(sources);
    } catch (error) {
      console.error("Error fetching system sources:", error);
      res.status(500).json({ message: "Failed to fetch system sources" });
    }
  });

  // Create user-owned custom source
  app.post('/api/sources', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sourceData = insertSourceSchema.omit({ isSystemSource: true, ownerId: true }).parse(req.body);
      const newSource = await storage.createUserSource(userId, sourceData);
      res.json(newSource);
    } catch (error) {
      console.error("Error creating user source:", error);
      res.status(500).json({ message: "Failed to create source" });
    }
  });

  // Get user's owned sources
  app.get('/api/my-sources', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sources = await storage.getUserOwnedSources(userId);
      res.json(sources);
    } catch (error) {
      console.error("Error fetching user owned sources:", error);
      res.status(500).json({ message: "Failed to fetch owned sources" });
    }
  });

  // Update user-owned source
  app.put('/api/sources/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const updates = insertSourceSchema.omit({ isSystemSource: true, ownerId: true }).partial().parse(req.body);
      const updatedSource = await storage.updateUserSource(userId, id, updates);
      res.json(updatedSource);
    } catch (error) {
      console.error("Error updating user source:", error);
      res.status(500).json({ message: "Failed to update source" });
    }
  });

  // Delete user-owned source
  app.delete('/api/sources/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      await storage.deleteUserSource(userId, id);
      res.json({ message: "Source deleted successfully" });
    } catch (error) {
      console.error("Error deleting user source:", error);
      res.status(500).json({ message: "Failed to delete source" });
    }
  });

  // Set user source preference (enable/disable source for user's feed)
  app.patch('/api/sources/:id/preference', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const { isEnabled } = req.body;
      
      // Security check: Verify user has access to this source
      // Get all sources accessible to this user (system sources + their own)
      const userSources = await storage.getUserSources(userId);
      const hasAccess = userSources.some(source => source.id === id);
      
      if (!hasAccess) {
        return res.status(403).json({ message: "Access denied: You don't have permission to modify preferences for this source" });
      }
      
      const preference = await storage.setUserSourcePreference({
        userId,
        sourceId: id,
        isEnabled: Boolean(isEnabled),
      });
      
      res.json(preference);
    } catch (error) {
      console.error("Error setting source preference:", error);
      res.status(500).json({ message: "Failed to set source preference" });
    }
  });

  // Admin endpoint to create system sources (for admin/system use only)
  app.post('/api/admin/system-sources', isAuthenticated, async (req: any, res) => {
    try {
      // TODO: Add admin authorization check
      const sourceData = insertSourceSchema.parse(req.body);
      const newSource = await storage.createSystemSource(sourceData);
      res.json(newSource);
    } catch (error) {
      console.error("Error creating system source:", error);
      res.status(500).json({ message: "Failed to create system source" });
    }
  });

  // Periodic news fetching endpoint (for admin/system use)
  app.post('/api/admin/fetch-news', async (req, res) => {
    try {
      await newsService.fetchLatestNews();
      res.json({ message: "News fetch completed" });
    } catch (error) {
      console.error("Error fetching news:", error);
      res.status(500).json({ message: "Failed to fetch news" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
