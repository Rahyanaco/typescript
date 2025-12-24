/**
 * Rahyana AI API - AI Code Assistant (TypeScript)
 * 
 * This example demonstrates an AI code assistant with full type safety.
 * Features:
 * - Code generation
 * - Code explanation
 * - Code review
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx real-world-projects/ai-code-assistant.ts
 * 
 * @file real-world-projects/ai-code-assistant.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

class AICodeAssistant {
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

  /**
   * Generate code based on description
   */
  async generateCode(description: string, language: string = 'typescript'): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an expert ${language} developer. Generate clean, well-documented code.`
      },
      {
        role: 'user',
        content: `Generate ${language} code for: ${description}`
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

  /**
   * Explain code
   */
  async explainCode(code: string): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a code explanation expert. Explain code clearly and concisely.'
      },
      {
        role: 'user',
        content: `Explain this code:\n\n\`\`\`typescript\n${code}\n\`\`\``
      }
    ];

    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages,
      max_tokens: 500,
      temperature: 0.5
    });

    const content = response.choices[0]?.message?.content;
    return typeof content === 'string' ? content : JSON.stringify(content);
  }
}

/**
 * Main function to demonstrate code assistant
 */
async function main(): Promise<void> {
  console.log('🚀 Starting AI Code Assistant Example (TypeScript)');
  console.log('='.repeat(60));

  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key. Set RAHYANA_API_KEY environment variable.');
  }

  try {
    const assistant = new AICodeAssistant(API_KEY, BASE_URL);

    console.log('\n📝 Example 1: Generate code');
    const code = await assistant.generateCode('a function to calculate factorial');
    console.log('💻 Generated Code:', code);

    console.log('\n📝 Example 2: Explain code');
    const explanation = await assistant.explainCode('function fact(n) { return n <= 1 ? 1 : n * fact(n-1); }');
    console.log('📚 Explanation:', explanation);

    console.log('\n✅ Code assistant example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('ai-code-assistant.ts') || process.argv[1]?.endsWith('ai-code-assistant.js')) {
  main();
}

