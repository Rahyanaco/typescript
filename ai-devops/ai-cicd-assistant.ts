/**
 * Rahyana AI API - AI CI/CD Assistant (TypeScript)
 * 
 * This example demonstrates an AI CI/CD assistant with full type safety.
 * Features:
 * - Pipeline generation
 * - Deployment optimization
 * - CI/CD analysis
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx ai-devops/ai-cicd-assistant.ts
 * 
 * @file ai-devops/ai-cicd-assistant.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

class AICICDAssistant {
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

  async generatePipeline(projectConfig: { language: string; framework: string; tests: boolean }): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a DevOps expert. Generate CI/CD pipeline configurations.'
      },
      {
        role: 'user',
        content: `Generate a CI/CD pipeline for:\nLanguage: ${projectConfig.language}\nFramework: ${projectConfig.framework}\nTests: ${projectConfig.tests ? 'Yes' : 'No'}`
      }
    ];

    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages,
      max_tokens: 1000,
      temperature: 0.3
    });

    const content = response.choices[0]?.message?.content;
    return typeof content === 'string' ? content : JSON.stringify(content);
  }
}

async function main(): Promise<void> {
  console.log('🚀 Starting AI CI/CD Assistant Example (TypeScript)');
  console.log('='.repeat(60));

  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key.');
  }

  try {
    const assistant = new AICICDAssistant(API_KEY, BASE_URL);
    const pipeline = await assistant.generatePipeline({
      language: 'TypeScript',
      framework: 'Node.js',
      tests: true
    });
    console.log('🔧 Generated Pipeline:', pipeline);
    console.log('\n✅ CI/CD assistant example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('ai-cicd-assistant.ts') || process.argv[1]?.endsWith('ai-cicd-assistant.js')) {
  main();
}

