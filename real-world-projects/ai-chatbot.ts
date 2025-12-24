/**
 * Rahyana AI API - AI Chatbot (TypeScript)
 * 
 * This example demonstrates a production-ready AI chatbot with full type safety.
 * Features:
 * - Conversation management
 * - Context awareness
 * - Multi-turn conversations
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx real-world-projects/ai-chatbot.ts
 * 
 * @file real-world-projects/ai-chatbot.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

interface ChatbotOptions {
  systemPrompt?: string;
  maxHistory?: number;
  language?: string;
}

class AIChatbot {
  private client: ReturnType<typeof createRahyanaClient>;
  private conversationHistory: ChatMessage[] = [];
  private systemPrompt: string;
  private maxHistory: number;

  constructor(apiKey: string, baseUrl: string, options: ChatbotOptions = {}) {
    const config: ClientConfig = {
      ...DEFAULT_CONFIG,
      apiKey,
      baseUrl,
      timeout: 30000,
      retries: 3
    };
    this.client = createRahyanaClient(config);
    this.systemPrompt = options.systemPrompt || 'You are a helpful AI assistant.';
    this.maxHistory = options.maxHistory || 10;
  }

  /**
   * Get response from chatbot
   */
  async getResponse(userMessage: string): Promise<string> {
    // Add user message to history
    this.conversationHistory.push({
      role: 'user',
      content: userMessage
    });

    // Limit history size
    if (this.conversationHistory.length > this.maxHistory * 2) {
      this.conversationHistory = this.conversationHistory.slice(-this.maxHistory * 2);
    }

    // Prepare messages with system prompt
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: this.systemPrompt
      },
      ...this.conversationHistory
    ];

    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages,
      stream: false,
      temperature: 0.7,
      max_tokens: 500
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content === 'string') {
      // Add assistant response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: content
      });
      return content;
    } else {
      throw new Error('Invalid response: Content is not a string');
    }
  }

  /**
   * Clear conversation history
   */
  clearHistory(): void {
    this.conversationHistory = [];
  }
}

/**
 * Main function to demonstrate chatbot
 */
async function main(): Promise<void> {
  console.log('🚀 Starting AI Chatbot Example (TypeScript)');
  console.log('='.repeat(60));

  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key. Set RAHYANA_API_KEY environment variable.');
  }

  try {
    const chatbot = new AIChatbot(API_KEY, BASE_URL, {
      systemPrompt: 'You are a helpful AI assistant. Respond in a friendly and informative manner.',
      maxHistory: 5
    });

    console.log('\n💬 Example conversation:');
    const response1 = await chatbot.getResponse('Hello! What can you help me with?');
    console.log('🤖 Assistant:', response1);

    const response2 = await chatbot.getResponse('Tell me about TypeScript.');
    console.log('🤖 Assistant:', response2);

    console.log('\n✅ Chatbot example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('ai-chatbot.ts') || process.argv[1]?.endsWith('ai-chatbot.js')) {
  main();
}

