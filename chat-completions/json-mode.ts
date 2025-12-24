/**
 * Rahyana AI API - JSON Mode (TypeScript)
 * 
 * This example demonstrates how to use JSON mode with the Rahyana API
 * to get structured JSON responses from the AI.
 * Features:
 * - Type-safe JSON mode
 * - Structured response parsing
 * - JSON validation
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx chat-completions/json-mode.ts
 * 
 * @file chat-completions/json-mode.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

/**
 * Example using JSON mode to get structured responses
 * 
 * @param prompt - Optional custom prompt requesting JSON
 * @returns The parsed JSON response
 * @throws Error if the API request fails or JSON parsing fails
 */
export async function jsonModeExample(
  prompt: string = 'یک شیء JSON معتبر با ساختار زیر برگردانید: {"name": "علی احمدی", "age": 30, "job": "برنامه‌نویس", "skills": ["JavaScript", "Python", "React"], "location": "تهران"}. هیچ متن اضافی قبل یا بعد از JSON ننویسید.'
): Promise<Record<string, unknown>> {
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
        content: prompt
      }
    ];

    const response = await client.chatCompletions({
      model: 'google/gemini-2.0-flash-001',
      messages,
      response_format: {
        type: 'json_object'
      },
      stream: false,
      temperature: 0.1,
      max_tokens: 200
    });

    if (!response.choices || !Array.isArray(response.choices) || response.choices.length === 0) {
      throw new Error('Invalid response: Missing or empty choices array');
    }

    const content = response.choices[0]?.message?.content;
    if (typeof content !== 'string') {
      throw new Error('Invalid response: Content is not a string');
    }

    console.log('✅ JSON Mode Response:');
    console.log('📝 Raw Response:', content);

    try {
      const jsonData = JSON.parse(content) as Record<string, unknown>;
      console.log('✅ Parsed JSON:', JSON.stringify(jsonData, null, 2));
      return jsonData;
    } catch (parseError) {
      console.error('❌ JSON Parse Error:', parseError instanceof Error ? parseError.message : String(parseError));
      console.log('📝 Raw content that failed to parse:', content);
      throw new Error(`Failed to parse JSON from response: ${parseError instanceof Error ? parseError.message : String(parseError)}`);
    }
  } catch (error) {
    console.error('❌ Error:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * Main function to demonstrate JSON mode
 */
async function main(): Promise<void> {
  console.log('🚀 Starting JSON Mode Example (TypeScript)');
  console.log('='.repeat(60));

  try {
    await jsonModeExample();
    console.log('\n✅ JSON mode example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('json-mode.ts') || process.argv[1]?.endsWith('json-mode.js')) {
  main();
}

