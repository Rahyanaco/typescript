/**
 * Rahyana AI API - Basic Chat Completions (TypeScript)
 * 
 * This example demonstrates basic chat completions using TypeScript with full type safety.
 * Features:
 * - Type-safe API calls
 * - Comprehensive error handling
 * - Multiple model support
 * - Response validation
 * - Async/await patterns
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE'; // Replace with your API key or use RAHYANA_API_KEY env var
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

/**
 * Basic chat completion example
 */
export async function basicChatExample(): Promise<void> {
  console.log('🚀 Starting Basic Chat Completions Example (TypeScript)');
  console.log('='.repeat(60));

  // Create client with type-safe configuration
  const config: ClientConfig = {
    ...DEFAULT_CONFIG,
    apiKey: API_KEY,
    baseUrl: BASE_URL,
    timeout: 30000,
    retries: 3
  };

  const client = createRahyanaClient(config);

  try {
    // Example 1: Simple conversation
    console.log('\n📝 Example 1: Simple Conversation');
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a helpful AI assistant. Respond in a friendly and informative manner.'
      },
      {
        role: 'user',
        content: 'Hello! Can you explain what TypeScript is and why it\'s useful?'
      }
    ];

    const response1 = await client.chatCompletions({
      model: 'openai/gpt-4o',
      messages,
      max_tokens: 200,
      temperature: 0.7
    });

    const content1 = response1.choices[0]?.message?.content;
    if (typeof content1 === 'string') {
      console.log('🤖 Assistant:', content1);
    } else {
      console.log('🤖 Assistant:', JSON.stringify(content1));
    }
    console.log('📊 Usage:', response1.usage);

    // Example 2: Multi-turn conversation
    console.log('\n📝 Example 2: Multi-turn Conversation');
    const conversationMessages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a coding mentor. Help users learn programming concepts step by step.'
      },
      {
        role: 'user',
        content: 'I want to learn about async/await in TypeScript.'
      }
    ];

    const response2 = await client.chatCompletions({
      model: 'openai/gpt-4o',
      messages: conversationMessages,
      max_tokens: 300,
      temperature: 0.5
    });

    const content2 = response2.choices[0]?.message?.content;
    if (typeof content2 === 'string') {
      console.log('🤖 Assistant:', content2);
    } else {
      console.log('🤖 Assistant:', JSON.stringify(content2));
    }

    // Add follow-up question
    conversationMessages.push(response2.choices[0].message);
    conversationMessages.push({
      role: 'user',
      content: 'Can you show me a practical example with error handling?'
    });

    const response3 = await client.chatCompletions({
      model: 'openai/gpt-4o',
      messages: conversationMessages,
      max_tokens: 400,
      temperature: 0.5
    });

    const content3 = response3.choices[0]?.message?.content;
    if (typeof content3 === 'string') {
      console.log('🤖 Assistant:', content3);
    } else {
      console.log('🤖 Assistant:', JSON.stringify(content3));
    }

    // Example 3: Different models comparison
    console.log('\n📝 Example 3: Model Comparison');
    // Note: Model names include provider prefix (e.g., 'openai/gpt-4o')
    const models: string[] = ['openai/gpt-4o', 'openai/gpt-4o-mini', 'openai/gpt-5'];
    const question = 'What are the benefits of using TypeScript over JavaScript?';

    for (const model of models) {
      try {
        console.log(`\n🔍 Testing model: ${model}`);
        const response = await client.chatCompletions({
          model,
          messages: [
            {
              role: 'user',
              content: question
            }
          ],
          max_tokens: 150,
          temperature: 0.3
        });

        const responseContent = response.choices[0]?.message?.content;
        if (typeof responseContent === 'string') {
          console.log(`✅ ${model}:`, responseContent.substring(0, 100) + '...');
        } else {
          console.log(`✅ ${model}:`, JSON.stringify(responseContent).substring(0, 100) + '...');
        }
        console.log(`📊 Tokens used: ${response.usage.total_tokens}`);
      } catch (error) {
        console.log(`❌ ${model}: Error - ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Example 4: JSON response format
    console.log('\n📝 Example 4: JSON Response Format');
    const jsonResponse = await client.chatCompletions({
      model: 'openai/gpt-4o',
      messages: [
        {
          role: 'user',
          content: 'Create a TypeScript interface for a user profile with name, email, age, and preferences.'
        }
      ],
      max_tokens: 200,
      temperature: 0.3,
      response_format: {
        type: 'json_object'
      }
    });

    console.log('🤖 JSON Response:', jsonResponse.choices[0].message.content);

    console.log('\n✅ All examples completed successfully!');

  } catch (error) {
    console.error('❌ Error in basic chat example:', error);
    throw error;
  }
}

/**
 * Advanced chat example with custom configuration
 */
export async function advancedChatExample(): Promise<void> {
  console.log('\n🚀 Advanced Chat Example');
  console.log('='.repeat(40));

  const client = createRahyanaClient({
    apiKey: API_KEY,
    baseUrl: BASE_URL,
    timeout: 60000, // Longer timeout for complex requests
    retries: 5,
    headers: {
      'X-Custom-Header': 'TypeScript-Example'
    }
  });

  try {
    // Complex conversation with multiple parameters
    const response = await client.chatCompletions({
      model: 'openai/gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are an expert TypeScript developer. Provide detailed, accurate information about TypeScript features and best practices.'
        },
        {
          role: 'user',
          content: 'Explain TypeScript generics with practical examples for a React component.'
        }
      ],
      max_tokens: 500,
      temperature: 0.2, // Lower temperature for more focused responses
      top_p: 0.9,
      frequency_penalty: 0.1,
      presence_penalty: 0.1,
      stop: ['\n\n---', 'END_OF_RESPONSE']
    });

    console.log('🤖 Advanced Response:', response.choices[0].message.content);
    console.log('📊 Detailed Usage:', {
      promptTokens: response.usage.prompt_tokens,
      completionTokens: response.usage.completion_tokens,
      totalTokens: response.usage.total_tokens
    });

  } catch (error) {
    console.error('❌ Error in advanced chat example:', error);
    throw error;
  }
}

/**
 * Error handling example
 */
export async function errorHandlingExample(): Promise<void> {
  console.log('\n🚀 Error Handling Example');
  console.log('='.repeat(40));

  // Create client with invalid configuration to demonstrate error handling
  const invalidClient = createRahyanaClient({
    apiKey: 'invalid-key',
    baseUrl: 'https://invalid-url.com/api/v1',
    timeout: 5000
  });

  try {
    await invalidClient.chatCompletions({
      model: 'openai/gpt-4o',
      messages: [{ role: 'user', content: 'Hello' }],
      max_tokens: 10
    });
  } catch (error) {
    console.log('✅ Error caught and handled:', error instanceof Error ? error.message : 'Unknown error');
  }

  // Demonstrate retry logic with rate limiting
  const client = createRahyanaClient({
    apiKey: API_KEY,
    baseUrl: BASE_URL,
    retries: 2
  });

  try {
    // This might hit rate limits, demonstrating retry logic
    const promises = Array(5).fill(null).map((_, i) => 
      client.chatCompletions({
        model: 'openai/gpt-4o-mini',
        messages: [{ role: 'user', content: `Request ${i + 1}` }],
        max_tokens: 10
      })
    );

    const results = await Promise.allSettled(promises);
    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    console.log(`📊 Batch results: ${successful} successful, ${failed} failed`);
  } catch (error) {
    console.log('✅ Batch error handled:', error instanceof Error ? error.message : 'Unknown error');
  }
}

// Main execution function
async function main(): Promise<void> {
  try {
    await basicChatExample();
    await advancedChatExample();
    await errorHandlingExample();
    
    console.log('\n🎉 All TypeScript examples completed successfully!');
  } catch (error) {
    console.error('💥 Fatal error:', error);
    process.exit(1);
  }
}

// Run the example if this file is executed directly
// Check if running as main module (Node.js compatible)
if (require.main === module || process.argv[1]?.endsWith('basic-chat.ts') || process.argv[1]?.endsWith('basic-chat.js')) {
  main();
}
