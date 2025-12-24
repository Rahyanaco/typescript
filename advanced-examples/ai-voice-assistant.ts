/**
 * Rahyana AI API - AI Voice Assistant (TypeScript)
 * 
 * This example demonstrates an AI voice assistant with full type safety.
 * Features:
 * - Voice command processing
 * - Natural language understanding
 * - Voice response generation
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx advanced-examples/ai-voice-assistant.ts
 * 
 * @file advanced-examples/ai-voice-assistant.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

class AIVoiceAssistant {
  private client: ReturnType<typeof createRahyanaClient>;
  private conversationHistory: ChatMessage[] = [];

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

  async processVoiceCommand(command: string): Promise<string> {
    this.conversationHistory.push({
      role: 'user',
      content: command
    });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a voice assistant. Respond concisely and naturally.'
      },
      ...this.conversationHistory.slice(-5)
    ];

    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages,
      max_tokens: 200,
      temperature: 0.7
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content === 'string') {
      this.conversationHistory.push({
        role: 'assistant',
        content: content
      });
      return content;
    } else {
      throw new Error('Invalid response');
    }
  }
}

async function main(): Promise<void> {
  console.log('🚀 Starting AI Voice Assistant Example (TypeScript)');
  console.log('='.repeat(60));

  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key.');
  }

  try {
    const assistant = new AIVoiceAssistant(API_KEY, BASE_URL);
    const response = await assistant.processVoiceCommand('What time is it?');
    console.log('🎤 Voice Response:', response);
    console.log('\n✅ Voice assistant example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('ai-voice-assistant.ts') || process.argv[1]?.endsWith('ai-voice-assistant.js')) {
  main();
}

