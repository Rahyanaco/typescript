/**
 * Rahyana AI API - Legacy Completions (TypeScript)
 * 
 * This example demonstrates how to use the legacy completions endpoint
 * for simple text completion tasks.
 * Features:
 * - Type-safe legacy completions
 * - Simple prompt-based completions
 * - Streaming support
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx completions/legacy-completions.ts
 * 
 * @file completions/legacy-completions.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ClientConfig } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

/**
 * Sends a legacy completion request to the Rahyana API
 * 
 * @param prompt - Completion prompt
 * @returns The API response containing the completion
 * @throws Error if the API request fails or response is invalid
 */
export async function legacyCompletion(
  prompt: string = 'در دنیای هوش مصنوعی،'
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
    const response = await client.completions({
      model: 'openai/gpt-4o',
      prompt: prompt,
      max_tokens: 100,
      temperature: 0.7,
      stop: ['\n', '###']
    });

    if (!response.choices || !Array.isArray(response.choices) || response.choices.length === 0) {
      throw new Error('Invalid response: Missing or empty choices array');
    }

    const text = response.choices[0]?.text;
    if (typeof text === 'string') {
      console.log('✅ Legacy Completion Response:');
      console.log('📝 Generated Text:', text);
      return text;
    } else {
      throw new Error('Invalid response: Text is not a string');
    }
  } catch (error) {
    console.error('❌ Error:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * Main function to demonstrate legacy completions
 */
async function main(): Promise<void> {
  console.log('🚀 Starting Legacy Completions Example (TypeScript)');
  console.log('='.repeat(60));

  try {
    await legacyCompletion();
    console.log('\n✅ Legacy completions example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('legacy-completions.ts') || process.argv[1]?.endsWith('legacy-completions.js')) {
  main();
}

