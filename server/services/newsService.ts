import { storage } from "../storage";
import type { InsertArticle, InsertSource } from "@shared/schema";

interface RSSItem {
  title: string;
  description: string;
  link: string;
  pubDate: Date;
  source: string;
}

class NewsService {
  private defaultSources = [
    {
      name: "TechCrunch",
      url: "https://techcrunch.com/feed/",
      type: "rss" as const,
      trustScore: 8,
    },
    {
      name: "Ars Technica",
      url: "https://feeds.arstechnica.com/arstechnica/index",
      type: "rss" as const,
      trustScore: 9,
    },
    {
      name: "The Verge",
      url: "https://www.theverge.com/rss/index.xml",
      type: "rss" as const,
      trustScore: 8,
    },
    {
      name: "MIT Technology Review",
      url: "https://www.technologyreview.com/feed/",
      type: "rss" as const,
      trustScore: 9,
    },
  ];

  async initializeDefaultSources(): Promise<void> {
    try {
      const existingSources = await storage.getSources();
      const existingUrls = existingSources.map(s => s.url);

      for (const source of this.defaultSources) {
        if (!existingUrls.includes(source.url)) {
          await storage.createSource(source);
        }
      }
    } catch (error) {
      console.error("Error initializing default sources:", error);
    }
  }

  async fetchRSSFeed(url: string): Promise<RSSItem[]> {
    try {
      const response = await fetch(url);
      const text = await response.text();
      
      // Simple RSS parsing - in production, you might want to use a proper XML parser
      const items: RSSItem[] = [];
      const itemMatches = text.match(/<item>([\s\S]*?)<\/item>/g);
      
      if (itemMatches) {
        for (const itemMatch of itemMatches.slice(0, 10)) { // Limit to 10 items per source
          const titleMatch = itemMatch.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>|<title>(.*?)<\/title>/);
          const descMatch = itemMatch.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>|<description>(.*?)<\/description>/);
          const linkMatch = itemMatch.match(/<link>(.*?)<\/link>/);
          const pubDateMatch = itemMatch.match(/<pubDate>(.*?)<\/pubDate>/);
          
          if (titleMatch && linkMatch) {
            const title = titleMatch[1] || titleMatch[2];
            const description = descMatch ? (descMatch[1] || descMatch[2]) : '';
            const link = linkMatch[1];
            const pubDate = pubDateMatch ? new Date(pubDateMatch[1]) : new Date();
            
            items.push({
              title: this.cleanText(title),
              description: this.cleanText(description),
              link: link.trim(),
              pubDate,
              source: url,
            });
          }
        }
      }
      
      return items;
    } catch (error) {
      console.error(`Error fetching RSS feed ${url}:`, error);
      return [];
    }
  }

  private cleanText(text: string): string {
    return text
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&[#\w]+;/g, '') // Remove HTML entities
      .trim();
  }

  private extractTopic(title: string, description: string): string {
    const text = `${title} ${description}`.toLowerCase();
    
    if (text.includes('ai') || text.includes('artificial intelligence') || text.includes('machine learning') || text.includes('ml')) {
      return 'AI/ML';
    }
    if (text.includes('cloud') || text.includes('aws') || text.includes('azure') || text.includes('kubernetes')) {
      return 'Cloud';
    }
    if (text.includes('developer') || text.includes('coding') || text.includes('programming') || text.includes('github')) {
      return 'Dev Tools';
    }
    if (text.includes('startup') || text.includes('venture') || text.includes('funding')) {
      return 'Startups';
    }
    if (text.includes('security') || text.includes('privacy') || text.includes('cyber')) {
      return 'Security';
    }
    
    return 'Technology';
  }

  async fetchLatestNews(): Promise<void> {
    try {
      console.log("Starting news fetch...");
      
      // Initialize sources if needed
      await this.initializeDefaultSources();
      
      const sources = await storage.getActiveSources();
      console.log(`Fetching from ${sources.length} sources`);
      
      for (const source of sources) {
        if (source.type === 'rss') {
          console.log(`Fetching from ${source.name}...`);
          const items = await this.fetchRSSFeed(source.url);
          
          for (const item of items) {
            try {
              // Check if article already exists
              const existingArticle = await storage.getArticleById(item.link);
              if (existingArticle) continue;
              
              const article: InsertArticle = {
                title: item.title,
                summary: item.description.substring(0, 500), // Limit summary length
                url: item.link,
                sourceId: source.id,
                topic: this.extractTopic(item.title, item.description),
                publishedAt: item.pubDate,
                content: item.description,
                isActive: true,
              };
              
              await storage.createArticle(article);
              console.log(`Added article: ${item.title.substring(0, 50)}...`);
            } catch (error) {
              console.error(`Error saving article ${item.title}:`, error);
            }
          }
        }
      }
      
      console.log("News fetch completed");
    } catch (error) {
      console.error("Error in fetchLatestNews:", error);
      throw error;
    }
  }
}

export const newsService = new NewsService();
