/**
 * Rahyana AI API - AI Content Generator (TypeScript)
 * 
 * A comprehensive content generation system with full type safety.
 * Features:
 * - Type-safe content generation
 * - Multiple content types
 * - SEO optimization
 * - Multi-language support
 * - Content validation
 * - Analytics tracking
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig, ModelType } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE'; // Replace with your API key or use RAHYANA_API_KEY env var
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

// Content Types
export type ContentType = 'blog' | 'social' | 'email' | 'product' | 'seo' | 'ad' | 'newsletter';
export type Language = 'en' | 'fa' | 'ar' | 'es' | 'fr' | 'de';
export type Tone = 'professional' | 'casual' | 'friendly' | 'authoritative' | 'creative' | 'technical';

// Content Generation Interfaces
export interface ContentRequest {
  type: ContentType;
  topic: string;
  language?: Language;
  tone?: Tone;
  length?: 'short' | 'medium' | 'long';
  keywords?: string[];
  targetAudience?: string;
  brandVoice?: string;
  seoOptimized?: boolean;
}

export interface ContentResponse {
  id: string;
  type: ContentType;
  content: string;
  title?: string;
  metaDescription?: string;
  keywords?: string[];
  wordCount: number;
  language: Language;
  tone: Tone;
  createdAt: Date;
  model: string;
  tokens: number;
  seoScore?: number;
}

export interface ContentAnalytics {
  totalGenerated: number;
  byType: Record<ContentType, number>;
  byLanguage: Record<Language, number>;
  averageWordCount: number;
  totalTokens: number;
  seoOptimizedCount: number;
}

export class AIContentGenerator {
  private client: ReturnType<typeof createRahyanaClient>;
  private analytics: ContentAnalytics;
  private contentHistory: ContentResponse[];

  constructor(config: ClientConfig) {
    this.client = createRahyanaClient({
      ...DEFAULT_CONFIG,
      ...config
    });
    this.analytics = {
      totalGenerated: 0,
      byType: {} as Record<ContentType, number>,
      byLanguage: {} as Record<Language, number>,
      averageWordCount: 0,
      totalTokens: 0,
      seoOptimizedCount: 0
    };
    this.contentHistory = [];
  }

  /**
   * Generate content based on request
   */
  async generateContent(request: ContentRequest): Promise<ContentResponse> {
    const startTime = Date.now();
    
    try {
      const prompt = this.buildPrompt(request);
      const model = this.selectModel(request.type);
      
      const messages: ChatMessage[] = [
        {
          role: 'system',
          content: this.getSystemPrompt(request)
        },
        {
          role: 'user',
          content: prompt
        }
      ];

      const response = await this.client.chatCompletions({
        model,
        messages,
        max_tokens: this.getMaxTokens(request.length),
        temperature: this.getTemperature(request.tone),
        response_format: request.seoOptimized ? { type: 'json_object' } : undefined
      });

      const content = this.parseResponse(response.choices[0].message.content, request);
      const contentResponse = this.createContentResponse(request, content, response, startTime);
      
      this.updateAnalytics(contentResponse);
      this.contentHistory.push(contentResponse);
      
      return contentResponse;

    } catch (error) {
      console.error('Error generating content:', error);
      throw new Error(`Content generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate blog post
   */
  async generateBlogPost(topic: string, options: Partial<ContentRequest> = {}): Promise<ContentResponse> {
    return this.generateContent({
      type: 'blog',
      topic,
      length: 'long',
      seoOptimized: true,
      ...options
    });
  }

  /**
   * Generate social media post
   */
  async generateSocialPost(platform: 'instagram' | 'twitter' | 'linkedin' | 'facebook', 
                          topic: string, 
                          options: Partial<ContentRequest> = {}): Promise<ContentResponse> {
    const length = platform === 'twitter' ? 'short' : 'medium';
    
    return this.generateContent({
      type: 'social',
      topic: `${platform} post about ${topic}`,
      length,
      ...options
    });
  }

  /**
   * Generate email content
   */
  async generateEmail(type: 'marketing' | 'newsletter' | 'transactional', 
                     subject: string, 
                     options: Partial<ContentRequest> = {}): Promise<ContentResponse> {
    return this.generateContent({
      type: 'email',
      topic: `${type} email: ${subject}`,
      length: 'medium',
      ...options
    });
  }

  /**
   * Generate product description
   */
  async generateProductDescription(productName: string, 
                                  features: string[], 
                                  benefits: string[], 
                                  options: Partial<ContentRequest> = {}): Promise<ContentResponse> {
    return this.generateContent({
      type: 'product',
      topic: `Product: ${productName}`,
      keywords: [...features, ...benefits],
      length: 'medium',
      ...options
    });
  }

  /**
   * Generate SEO-optimized content
   */
  async generateSEOContent(keyword: string, 
                          targetAudience: string, 
                          options: Partial<ContentRequest> = {}): Promise<ContentResponse> {
    return this.generateContent({
      type: 'seo',
      topic: keyword,
      keywords: [keyword],
      targetAudience,
      seoOptimized: true,
      length: 'long',
      ...options
    });
  }

  /**
   * Generate content campaign
   */
  async generateContentCampaign(topic: string, 
                               platforms: ContentType[], 
                               options: Partial<ContentRequest> = {}): Promise<ContentResponse[]> {
    const results: ContentResponse[] = [];
    
    for (const platform of platforms) {
      try {
        const content = await this.generateContent({
          type: platform,
          topic,
          ...options
        });
        results.push(content);
        
        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Failed to generate content for ${platform}:`, error);
      }
    }
    
    return results;
  }

  /**
   * Get content analytics
   */
  getAnalytics(): ContentAnalytics {
    return { ...this.analytics };
  }

  /**
   * Get content history
   */
  getContentHistory(): ContentResponse[] {
    return [...this.contentHistory];
  }

  /**
   * Search content history
   */
  searchContent(query: string): ContentResponse[] {
    return this.contentHistory.filter(content => 
      content.content.toLowerCase().includes(query.toLowerCase()) ||
      content.topic.toLowerCase().includes(query.toLowerCase())
    );
  }

  // Private helper methods
  private buildPrompt(request: ContentRequest): string {
    const { type, topic, keywords, targetAudience, brandVoice } = request;
    
    let prompt = `Generate ${type} content about "${topic}"`;
    
    if (keywords && keywords.length > 0) {
      prompt += ` using these keywords: ${keywords.join(', ')}`;
    }
    
    if (targetAudience) {
      prompt += ` for ${targetAudience}`;
    }
    
    if (brandVoice) {
      prompt += ` in ${brandVoice} voice`;
    }
    
    if (request.seoOptimized) {
      prompt += '. Include title, content, meta description, and keywords in JSON format.';
    }
    
    return prompt;
  }

  private getSystemPrompt(request: ContentRequest): string {
    const { type, language = 'en', tone = 'professional' } = request;
    
    const languageNames = {
      en: 'English',
      fa: 'Persian/Farsi',
      ar: 'Arabic',
      es: 'Spanish',
      fr: 'French',
      de: 'German'
    };
    
    const toneDescriptions = {
      professional: 'professional and formal',
      casual: 'casual and conversational',
      friendly: 'friendly and approachable',
      authoritative: 'authoritative and expert',
      creative: 'creative and engaging',
      technical: 'technical and detailed'
    };
    
    return `You are an expert content writer specializing in ${type} content. 
    Write in ${languageNames[language]} with a ${toneDescriptions[tone]} tone. 
    Create high-quality, engaging content that provides value to readers.`;
  }

  private selectModel(type: ContentType): ModelType {
    const modelMap: Record<ContentType, ModelType> = {
      blog: 'openai/gpt-4o',
      social: 'openai/gpt-4o-mini',
      email: 'openai/gpt-4o-mini',
      product: 'openai/gpt-4o',
      seo: 'openai/gpt-5',
      ad: 'openai/gpt-4o-mini',
      newsletter: 'openai/gpt-4o'
    };
    
    return modelMap[type] || 'openai/gpt-4o';
  }

  private getMaxTokens(length?: string): number {
    const tokenMap = {
      short: 200,
      medium: 500,
      long: 1000
    };
    
    return tokenMap[length as keyof typeof tokenMap] || 500;
  }

  private getTemperature(tone?: Tone): number {
    const temperatureMap = {
      professional: 0.3,
      casual: 0.7,
      friendly: 0.6,
      authoritative: 0.2,
      creative: 0.8,
      technical: 0.3
    };
    
    return temperatureMap[tone as keyof typeof temperatureMap] || 0.5;
  }

  private parseResponse(content: string, request: ContentRequest): any {
    if (request.seoOptimized) {
      try {
        return JSON.parse(content);
      } catch {
        return { content, title: '', metaDescription: '', keywords: [] };
      }
    }
    
    return { content };
  }

  private createContentResponse(request: ContentRequest, 
                               content: any, 
                               response: any, 
                               startTime: number): ContentResponse {
    return {
      id: `content_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: request.type,
      content: content.content || content,
      title: content.title,
      metaDescription: content.metaDescription,
      keywords: content.keywords || request.keywords || [],
      wordCount: (content.content || content).split(' ').length,
      language: request.language || 'en',
      tone: request.tone || 'professional',
      createdAt: new Date(),
      model: response.model,
      tokens: response.usage.total_tokens,
      seoScore: request.seoOptimized ? this.calculateSEOScore(content) : undefined
    };
  }

  private calculateSEOScore(content: any): number {
    let score = 0;
    
    if (content.title && content.title.length > 30 && content.title.length < 60) score += 25;
    if (content.metaDescription && content.metaDescription.length > 120 && content.metaDescription.length < 160) score += 25;
    if (content.keywords && content.keywords.length > 0) score += 25;
    if (content.content && content.content.length > 300) score += 25;
    
    return score;
  }

  private updateAnalytics(content: ContentResponse): void {
    this.analytics.totalGenerated++;
    this.analytics.byType[content.type] = (this.analytics.byType[content.type] || 0) + 1;
    this.analytics.byLanguage[content.language] = (this.analytics.byLanguage[content.language] || 0) + 1;
    this.analytics.totalTokens += content.tokens;
    this.analytics.averageWordCount = this.contentHistory.reduce((sum, c) => sum + c.wordCount, 0) / this.contentHistory.length;
    
    if (content.seoScore && content.seoScore > 75) {
      this.analytics.seoOptimizedCount++;
    }
  }
}

// Example usage and demonstration
async function demonstrateContentGenerator(): Promise<void> {
  console.log('🚀 Starting AI Content Generator Example (TypeScript)');
  console.log('='.repeat(60));

  const generator = new AIContentGenerator({
    apiKey: API_KEY,
    baseUrl: BASE_URL
  });

  try {
    // Example 1: Blog post
    console.log('\n📝 Example 1: Blog Post Generation');
    const blogPost = await generator.generateBlogPost(
      'TypeScript Best Practices for Large Applications',
      {
        language: 'en',
        tone: 'technical',
        keywords: ['TypeScript', 'best practices', 'large applications', 'scalability'],
        targetAudience: 'senior developers'
      }
    );
    
    console.log('✅ Blog post generated:');
    console.log(`📄 Title: ${blogPost.title}`);
    console.log(`📝 Content: ${blogPost.content.substring(0, 200)}...`);
    console.log(`📊 Word count: ${blogPost.wordCount}`);
    console.log(`🔍 SEO Score: ${blogPost.seoScore}/100`);

    // Example 2: Social media posts
    console.log('\n📱 Example 2: Social Media Campaign');
    const socialPosts = await generator.generateContentCampaign(
      'New TypeScript features in 2024',
      ['social', 'social', 'social'], // Instagram, Twitter, LinkedIn
      {
        language: 'en',
        tone: 'casual'
      }
    );
    
    socialPosts.forEach((post, index) => {
      console.log(`\n📱 Platform ${index + 1}:`);
      console.log(`📝 Content: ${post.content}`);
      console.log(`📊 Word count: ${post.wordCount}`);
    });

    // Example 3: Product description
    console.log('\n🛍️ Example 3: Product Description');
    const productDesc = await generator.generateProductDescription(
      'TypeScript IDE Extension',
      ['IntelliSense', 'Error detection', 'Refactoring', 'Debugging'],
      ['Faster development', 'Fewer bugs', 'Better code quality', 'Team productivity'],
      {
        language: 'en',
        tone: 'professional'
      }
    );
    
    console.log('✅ Product description generated:');
    console.log(`📝 Content: ${productDesc.content}`);
    console.log(`🏷️ Keywords: ${productDesc.keywords.join(', ')}`);

    // Example 4: Multi-language content
    console.log('\n🌍 Example 4: Multi-language Content');
    const languages: Language[] = ['en', 'fa', 'ar'];
    
    for (const lang of languages) {
      const content = await generator.generateContent({
        type: 'blog',
        topic: 'Introduction to TypeScript',
        language: lang,
        tone: 'friendly',
        length: 'short'
      });
      
      console.log(`\n🌍 ${lang.toUpperCase()}: ${content.content.substring(0, 100)}...`);
    }

    // Show analytics
    console.log('\n📊 Content Generation Analytics:');
    const analytics = generator.getAnalytics();
    console.log(`📈 Total generated: ${analytics.totalGenerated}`);
    console.log(`📊 By type:`, analytics.byType);
    console.log(`🌍 By language:`, analytics.byLanguage);
    console.log(`📝 Average word count: ${analytics.averageWordCount.toFixed(1)}`);
    console.log(`🔍 SEO optimized: ${analytics.seoOptimizedCount}`);

    console.log('\n✅ All content generation examples completed successfully!');

  } catch (error) {
    console.error('❌ Error in content generator example:', error);
    throw error;
  }
}

// Main execution function
async function main(): Promise<void> {
  try {
    await demonstrateContentGenerator();
    console.log('\n🎉 AI Content Generator TypeScript example completed!');
  } catch (error) {
    console.error('💥 Fatal error:', error);
    process.exit(1);
  }
}

// Run the example if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
