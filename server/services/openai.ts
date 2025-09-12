import OpenAI from "openai";
import type { Article, Elaboration, QnaResponse } from "@shared/schema";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

interface ElaborationData {
  summary: string;
  keyTakeaways: string[];
  whyItMatters: string;
  citations: any;
}

interface DraftData {
  content: string;
  title?: string;
}

interface RoundupData {
  title: string;
  content: string;
}

interface DraftOptions {
  article: Article;
  elaboration?: Elaboration;
  qnaResponse?: QnaResponse;
  platform: 'linkedin' | 'substack';
  template?: string;
  customInstructions?: string;
}

class OpenAIService {
  async generateElaboration(article: Article): Promise<ElaborationData> {
    try {
      const prompt = `Analyze this tech/AI article and provide a comprehensive elaboration:

Title: ${article.title}
Summary: ${article.summary}
URL: ${article.url}

Please provide your analysis in JSON format with the following structure:
{
  "summary": "150-250 word detailed summary",
  "keyTakeaways": ["takeaway 1", "takeaway 2", "takeaway 3"],
  "whyItMatters": "Brief paragraph explaining business impact and broader implications",
  "citations": [{"source": "source name", "url": "source url", "trustScore": 5}]
}

Focus on:
- Technical implications and business impact
- How this affects the broader tech/AI landscape
- Potential challenges or opportunities
- Clear, actionable insights`;

      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      return {
        summary: result.summary || "",
        keyTakeaways: result.keyTakeaways || [],
        whyItMatters: result.whyItMatters || "",
        citations: result.citations || [{ source: article.url, url: article.url, trustScore: 5 }],
      };
    } catch (error) {
      console.error("Error generating elaboration:", error);
      throw new Error("Failed to generate elaboration");
    }
  }

  async generateDraft(options: DraftOptions): Promise<DraftData> {
    const { article, elaboration, qnaResponse, platform, template, customInstructions } = options;

    try {
      let prompt = `Create a ${platform} post about this tech/AI article:

Title: ${article.title}
Summary: ${article.summary}
URL: ${article.url}`;

      if (elaboration) {
        prompt += `\n\nElaboration Summary: ${elaboration.summary}
Key Takeaways: ${elaboration.keyTakeaways?.join(', ')}
Why It Matters: ${elaboration.whyItMatters}`;
      }

      if (qnaResponse?.responses) {
        prompt += `\n\nPersonal Perspective:`;
        const responses = qnaResponse.responses as any[];
        responses.forEach((r: any) => {
          prompt += `\nQ: ${r.question}\nA: ${r.answer}`;
        });
      }

      prompt += `\n\nPlatform: ${platform}
Template: ${template || 'conversational'}
${customInstructions ? `Custom Instructions: ${customInstructions}` : ''}

Please generate content in JSON format:
{
  "content": "post content with proper formatting",
  "title": "optional title for substack posts"
}

Guidelines:
- For LinkedIn: Keep under 280 characters, use emojis, include hashtags
- For Substack: Longer form article with proper headings and structure  
- Include clear attribution and source links
- Incorporate the personal perspective naturally
- Use engaging, authentic tone
- Add relevant hashtags for discoverability`;

      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      return {
        content: result.content || "",
        title: result.title,
      };
    } catch (error) {
      console.error("Error generating draft:", error);
      throw new Error("Failed to generate draft");
    }
  }

  async generateRoundup(articles: Article[], period: string): Promise<RoundupData> {
    try {
      const articlesText = articles.map(article => 
        `- ${article.title}\n  Summary: ${article.summary}\n  URL: ${article.url}`
      ).join('\n\n');

      const prompt = `Create a ${period} roundup newsletter from these saved tech/AI articles:

${articlesText}

Please generate a comprehensive roundup in JSON format:
{
  "title": "Compelling newsletter title",
  "content": "Full newsletter content with proper structure"
}

Structure the content with:
- Engaging introduction
- Grouped articles by themes/topics
- Key insights and trends
- Personal commentary tying articles together
- Clear citations and links
- Call to action for engagement

Make it suitable for both LinkedIn articles and Substack newsletters.
Focus on providing value through synthesis and analysis, not just summarization.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      return {
        title: result.title || `${period.charAt(0).toUpperCase() + period.slice(1)} Tech Roundup`,
        content: result.content || "",
      };
    } catch (error) {
      console.error("Error generating roundup:", error);
      throw new Error("Failed to generate roundup");
    }
  }
}

export const openaiService = new OpenAIService();
