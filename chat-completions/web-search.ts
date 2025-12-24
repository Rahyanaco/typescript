/**
 * Rahyana AI API - Web Search (TypeScript)
 * 
 * This example demonstrates how to use web search functionality with the Rahyana API
 * for getting real-time information from the internet.
 * Features:
 * - Type-safe web search
 * - Real-time information retrieval
 * - Search result processing
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx chat-completions/web-search.ts
 * 
 * @file chat-completions/web-search.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

/**
 * Performs a web search using the Rahyana API
 * 
 * @param query - Search query
 * @returns The API response containing search results
 * @throws Error if the API request fails or response is invalid
 */
export async function webSearch(
  query: string = 'آخرین اخبار درباره هوش مصنوعی در سال 2024 چیست؟'
): Promise<string> {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key. Set RAHYANA_API_KEY environment variable.');
  }

  const config: ClientConfig = {
    ...DEFAULT_CONFIG,
    apiKey: API_KEY,
    baseUrl: BASE_URL,
    timeout: 30000,
    retries: 3
  };

  const client = createRahyanaClient(config);

  try {
    const messages: ChatMessage[] = [
      {
        role: 'user',
        content: query
      }
    ];

    const response = await client.chatCompletions({
      model: 'google/gemini-2.0-flash-001',
      messages,
      web_search_options: {
        search: true
      },
      stream: false,
      temperature: 0.7,
      max_tokens: 300
    });

    if (!response.choices || !Array.isArray(response.choices) || response.choices.length === 0) {
      throw new Error('Invalid response: Missing or empty choices array');
    }

    const content = response.choices[0]?.message?.content;
    if (typeof content === 'string') {
      console.log('✅ Web Search Response:');
      console.log('📝 Search Results:', content);
      return content;
    } else {
      throw new Error('Invalid response: Content is not a string');
    }
  } catch (error) {
    console.error('❌ Error performing web search:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * Main function to demonstrate web search
 */
async function main(): Promise<void> {
  console.log('🚀 Starting Web Search Example (TypeScript)');
  console.log('='.repeat(60));

  try {
    await webSearch();
    console.log('\n✅ Web search example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('web-search.ts') || process.argv[1]?.endsWith('web-search.js')) {
  main();
}

