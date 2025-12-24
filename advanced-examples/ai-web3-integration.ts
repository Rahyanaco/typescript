/**
 * Rahyana AI API - AI Web3 Integration (TypeScript)
 * 
 * This example demonstrates AI Web3 integration with full type safety.
 * Features:
 * - Smart contract analysis
 * - Transaction insights
 * - Web3 data processing
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx advanced-examples/ai-web3-integration.ts
 * 
 * @file advanced-examples/ai-web3-integration.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

class AIWeb3Integration {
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

  async analyzeSmartContract(contractCode: string): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a Web3 security expert. Analyze smart contracts for security issues.'
      },
      {
        role: 'user',
        content: `Analyze this smart contract code:\n\n\`\`\`solidity\n${contractCode}\n\`\`\``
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
  console.log('🚀 Starting AI Web3 Integration Example (TypeScript)');
  console.log('='.repeat(60));

  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key.');
  }

  try {
    const web3 = new AIWeb3Integration(API_KEY, BASE_URL);
    const sampleContract = 'contract SimpleStorage { uint256 public data; function set(uint256 x) public { data = x; } }';
    const analysis = await web3.analyzeSmartContract(sampleContract);
    console.log('🔍 Contract Analysis:', analysis);
    console.log('\n✅ Web3 integration example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('ai-web3-integration.ts') || process.argv[1]?.endsWith('ai-web3-integration.js')) {
  main();
}

