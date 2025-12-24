/**
 * Rahyana AI API - Get Models (TypeScript)
 * 
 * This example demonstrates how to retrieve the list of available models
 * from the Rahyana API.
 * Features:
 * - Type-safe model retrieval
 * - Model filtering and searching
 * - Model information display
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx models/get-models.ts
 * 
 * @file models/get-models.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ClientConfig, Model } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

/**
 * Retrieves the list of available models from the Rahyana API
 * 
 * @returns The API response containing the list of models
 * @throws Error if the API request fails or response is invalid
 */
export async function getAvailableModels(): Promise<Model[]> {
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
    const response = await client.getModels();

    if (!response.data || !Array.isArray(response.data)) {
      throw new Error('Invalid response: Missing or invalid data array');
    }

    console.log(`✅ Found ${response.data.length} models:`);
    console.log('='.repeat(50));

    response.data.forEach((model: Model, index: number) => {
      console.log(`${index + 1}. ${model.id}`);
      console.log(`   Object: ${model.object}`);
      console.log(`   Owned by: ${model.owned_by}`);
      if (model.root) console.log(`   Root: ${model.root}`);
      console.log('   ' + '-'.repeat(48));
    });

    return response.data;
  } catch (error) {
    console.error('❌ Error getting models:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * Main function to demonstrate getting models
 */
async function main(): Promise<void> {
  console.log('🚀 Starting Get Models Example (TypeScript)');
  console.log('='.repeat(60));

  try {
    await getAvailableModels();
    console.log('\n✅ Get models example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('get-models.ts') || process.argv[1]?.endsWith('get-models.js')) {
  main();
}

