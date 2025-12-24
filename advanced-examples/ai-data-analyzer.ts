/**
 * Rahyana AI API - AI Data Analyzer (TypeScript)
 * 
 * This example demonstrates an AI data analyzer with full type safety.
 * Features:
 * - Data analysis
 * - Pattern recognition
 * - Statistical insights
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx advanced-examples/ai-data-analyzer.ts
 * 
 * @file advanced-examples/ai-data-analyzer.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

class AIDataAnalyzer {
  private client: ReturnType<typeof createRahyanaClient>;

  constructor(apiKey: string, baseUrl: string) {
    const config: ClientConfig = {
      ...DEFAULT_CONFIG,
      apiKey,
      baseUrl,
      timeout: 30000,
      retries: 3
    };
    this.client = createRahyanaClient(config);
  }

  async analyzeData(data: unknown[], description: string): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a data analysis expert. Provide clear insights and patterns.'
      },
      {
        role: 'user',
        content: `Analyze this data: ${JSON.stringify(data)}\n\nDescription: ${description}\n\nProvide key insights and patterns.`
      }
    ];

    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages,
      max_tokens: 500,
      temperature: 0.3
    });

    const content = response.choices[0]?.message?.content;
    return typeof content === 'string' ? content : JSON.stringify(content);
  }
}

async function main(): Promise<void> {
  console.log('🚀 Starting AI Data Analyzer Example (TypeScript)');
  console.log('='.repeat(60));

  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key.');
  }

  try {
    const analyzer = new AIDataAnalyzer(API_KEY, BASE_URL);
    const sampleData = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    const analysis = await analyzer.analyzeData(sampleData, 'Sales data for Q1');
    console.log('📊 Analysis:', analysis);
    console.log('\n✅ Data analyzer example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('ai-data-analyzer.ts') || process.argv[1]?.endsWith('ai-data-analyzer.js')) {
  main();
}

