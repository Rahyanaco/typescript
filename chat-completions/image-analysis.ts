/**
 * Rahyana AI API - Image Analysis (TypeScript)
 * 
 * This example demonstrates how to analyze images using the Rahyana API
 * with base64-encoded image data.
 * Features:
 * - Type-safe image analysis
 * - Support for base64 and URL images
 * - Image description and analysis
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx chat-completions/image-analysis.ts
 * 
 * @file chat-completions/image-analysis.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig, ChatContent } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

// Sample base64-encoded image (1x1 pixel red PNG)
const SAMPLE_IMAGE_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

/**
 * Analyzes an image using base64-encoded image data
 * 
 * @param imageBase64 - Base64 encoded image data
 * @param prompt - Analysis prompt
 * @returns The API response containing analysis
 * @throws Error if the API request fails or response is invalid
 */
export async function analyzeImage(
  imageBase64: string = SAMPLE_IMAGE_BASE64,
  prompt: string = 'این تصویر چه چیزی را نشان می‌دهد؟ جزئیات را توضیح دهید.'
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
        content: [
          {
            type: 'text',
            text: prompt
          },
          {
            type: 'image_url',
            image_url: {
              url: `data:image/png;base64,${imageBase64}`
            }
          } as ChatContent
        ]
      }
    ];

    const response = await client.chatCompletions({
      model: 'openai/gpt-4o',
      messages,
      stream: false,
      temperature: 0.7,
      max_tokens: 200
    });

    if (!response.choices || !Array.isArray(response.choices) || response.choices.length === 0) {
      throw new Error('Invalid response: Missing or empty choices array');
    }

    const content = response.choices[0]?.message?.content;
    if (typeof content === 'string') {
      console.log('✅ Image Analysis Response:');
      console.log('📝 Analysis Result:', content);
      return content;
    } else {
      throw new Error('Invalid response: Content is not a string');
    }
  } catch (error) {
    console.error('❌ Error analyzing image:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * Main function to demonstrate image analysis
 */
async function main(): Promise<void> {
  console.log('🚀 Starting Image Analysis Example (TypeScript)');
  console.log('='.repeat(60));

  try {
    await analyzeImage();
    console.log('\n✅ Image analysis example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('image-analysis.ts') || process.argv[1]?.endsWith('image-analysis.js')) {
  main();
}

