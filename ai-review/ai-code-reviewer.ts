/**
 * Rahyana AI API - AI Code Reviewer (TypeScript)
 * 
 * This example demonstrates an AI code reviewer with full type safety.
 * Features:
 * - Code quality analysis
 * - Security review
 * - Best practices checking
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx ai-review/ai-code-reviewer.ts
 * 
 * @file ai-review/ai-code-reviewer.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

class AICodeReviewer {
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

  async reviewCode(code: string, language: string = 'typescript'): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a code review expert. Review code for quality, security, and best practices.'
      },
      {
        role: 'user',
        content: `Review this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\`\n\nProvide feedback on code quality, security, and best practices.`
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
  console.log('🚀 Starting AI Code Reviewer Example (TypeScript)');
  console.log('='.repeat(60));

  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key.');
  }

  try {
    const reviewer = new AICodeReviewer(API_KEY, BASE_URL);
    const sampleCode = 'function add(a, b) { return a + b; }';
    const review = await reviewer.reviewCode(sampleCode, 'typescript');
    console.log('🔍 Code Review:', review);
    console.log('\n✅ Code reviewer example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('ai-code-reviewer.ts') || process.argv[1]?.endsWith('ai-code-reviewer.js')) {
  main();
}

