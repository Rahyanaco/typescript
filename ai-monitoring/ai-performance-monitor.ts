/**
 * Rahyana AI API - AI Performance Monitor (TypeScript)
 * 
 * This example demonstrates an AI performance monitor with full type safety.
 * Features:
 * - Performance analysis
 * - Optimization suggestions
 * - Monitoring insights
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx ai-monitoring/ai-performance-monitor.ts
 * 
 * @file ai-monitoring/ai-performance-monitor.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

class AIPerformanceMonitor {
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

  async analyzePerformance(metrics: { responseTime: number; throughput: number; errorRate: number }): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a performance analysis expert. Provide optimization recommendations.'
      },
      {
        role: 'user',
        content: `Analyze these performance metrics:\nResponse Time: ${metrics.responseTime}ms\nThroughput: ${metrics.throughput} req/s\nError Rate: ${metrics.errorRate}%\n\nProvide insights and recommendations.`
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
  console.log('🚀 Starting AI Performance Monitor Example (TypeScript)');
  console.log('='.repeat(60));

  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key.');
  }

  try {
    const monitor = new AIPerformanceMonitor(API_KEY, BASE_URL);
    const analysis = await monitor.analyzePerformance({
      responseTime: 250,
      throughput: 100,
      errorRate: 2
    });
    console.log('📊 Performance Analysis:', analysis);
    console.log('\n✅ Performance monitor example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('ai-performance-monitor.ts') || process.argv[1]?.endsWith('ai-performance-monitor.js')) {
  main();
}

