/**
 * Rahyana AI API - AI Documentation Generator (TypeScript)
 * 
 * This example demonstrates an AI documentation generator with full type safety.
 * Features:
 * - README generation
 * - API documentation
 * - Code documentation
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx ai-docs/ai-documentation-generator.ts
 * 
 * @file ai-docs/ai-documentation-generator.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

class AIDocumentationGenerator {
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

  async generateReadme(projectInfo: { name: string; description: string; language: string }): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a technical writer. Generate comprehensive README files.'
      },
      {
        role: 'user',
        content: `Generate a README for:\nName: ${projectInfo.name}\nDescription: ${projectInfo.description}\nLanguage: ${projectInfo.language}`
      }
    ];

    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages,
      max_tokens: 1000,
      temperature: 0.5
    });

    const content = response.choices[0]?.message?.content;
    return typeof content === 'string' ? content : JSON.stringify(content);
  }
}

async function main(): Promise<void> {
  console.log('🚀 Starting AI Documentation Generator Example (TypeScript)');
  console.log('='.repeat(60));

  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key.');
  }

  try {
    const generator = new AIDocumentationGenerator(API_KEY, BASE_URL);
    const readme = await generator.generateReadme({
      name: 'My Project',
      description: 'A TypeScript project using Rahyana AI API',
      language: 'TypeScript'
    });
    console.log('📚 Generated README:', readme);
    console.log('\n✅ Documentation generator example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('ai-documentation-generator.ts') || process.argv[1]?.endsWith('ai-documentation-generator.js')) {
  main();
}

