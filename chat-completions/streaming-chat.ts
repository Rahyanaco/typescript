/**
 * Rahyana AI API - Streaming Chat Completions (TypeScript)
 * 
 * This example demonstrates streaming chat completions with TypeScript.
 * Features:
 * - Real-time streaming responses
 * - Type-safe streaming
 * - Progress indicators
 * - Error handling for streams
 * - Multiple streaming patterns
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE'; // Replace with your API key or use RAHYANA_API_KEY env var
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

/**
 * Basic streaming chat example
 */
export async function basicStreamingExample(): Promise<void> {
  console.log('🚀 Starting Streaming Chat Completions Example (TypeScript)');
  console.log('='.repeat(60));

  const config: ClientConfig = {
    ...DEFAULT_CONFIG,
    apiKey: API_KEY,
    baseUrl: BASE_URL
  };

  const client = createRahyanaClient(config);

  try {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a helpful AI assistant. Respond in a conversational manner.'
      },
      {
        role: 'user',
        content: 'Write a short story about a TypeScript developer who discovers a magical interface.'
      }
    ];

    console.log('\n📝 Streaming Response:');
    console.log('🤖 Assistant: ', { end: '' });

    let fullResponse = '';
    let tokenCount = 0;

    for await (const chunk of client.streamChatCompletions({
      model: 'openai/gpt-4o',
      messages,
      max_tokens: 300,
      temperature: 0.7
    })) {
      if (chunk.choices[0]?.message?.content) {
        const content = chunk.choices[0].message.content;
        // Type narrowing for content
        if (typeof content === 'string') {
          fullResponse += content;
          tokenCount++;
          
          // Print each chunk as it arrives
          process.stdout.write(content);
        
          // Add a small delay to simulate real-time streaming
          await new Promise(resolve => setTimeout(resolve, 50));
        }
      }
    }

    console.log('\n\n📊 Streaming Complete:');
    console.log(`📝 Total tokens: ${tokenCount}`);
    console.log(`📏 Response length: ${fullResponse.length} characters`);
    console.log(`✅ Full response: ${fullResponse}`);

  } catch (error) {
    console.error('❌ Error in streaming example:', error);
    throw error;
  }
}

/**
 * Advanced streaming with progress tracking
 */
export async function advancedStreamingExample(): Promise<void> {
  console.log('\n🚀 Advanced Streaming Example');
  console.log('='.repeat(40));

  const client = createRahyanaClient({
    apiKey: API_KEY,
    baseUrl: BASE_URL,
    timeout: 60000
  });

  try {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are an expert TypeScript developer. Explain concepts clearly with code examples.'
      },
      {
        role: 'user',
        content: 'Explain TypeScript decorators with practical examples for a web application.'
      }
    ];

    console.log('\n📝 Advanced Streaming Response:');
    console.log('🤖 Assistant: ', { end: '' });

    let fullResponse = '';
    let chunkCount = 0;
    const startTime = Date.now();

    // Track progress
    const progressInterval = setInterval(() => {
      process.stdout.write(`\r📊 Chunks: ${chunkCount} | Time: ${Date.now() - startTime}ms`);
    }, 100);

    for await (const chunk of client.streamChatCompletions({
      model: 'openai/gpt-4o',
      messages,
      max_tokens: 500,
      temperature: 0.3,
      top_p: 0.9
    })) {
      if (chunk.choices[0]?.message?.content) {
        const content = chunk.choices[0].message.content;
        fullResponse += content;
        chunkCount++;
        
        // Print content with syntax highlighting simulation
        process.stdout.write(content);
        
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 30));
      }
    }

    clearInterval(progressInterval);
    
    const endTime = Date.now();
    const duration = endTime - startTime;

    console.log('\n\n📊 Advanced Streaming Complete:');
    console.log(`📝 Total chunks: ${chunkCount}`);
    console.log(`⏱️  Duration: ${duration}ms`);
    console.log(`📏 Response length: ${fullResponse.length} characters`);
    console.log(`⚡ Average speed: ${(fullResponse.length / duration * 1000).toFixed(2)} chars/sec`);

  } catch (error) {
    console.error('❌ Error in advanced streaming example:', error);
    throw error;
  }
}

/**
 * Streaming with error handling and recovery
 */
export async function streamingWithErrorHandling(): Promise<void> {
  console.log('\n🚀 Streaming with Error Handling');
  console.log('='.repeat(40));

  const client = createRahyanaClient({
    apiKey: API_KEY,
    baseUrl: BASE_URL,
    retries: 2
  });

  try {
    const messages: ChatMessage[] = [
      {
        role: 'user',
        content: 'Explain the benefits of using TypeScript in large-scale applications.'
      }
    ];

    console.log('\n📝 Streaming with Error Recovery:');
    console.log('🤖 Assistant: ', { end: '' });

    let fullResponse = '';
    let errorCount = 0;

    try {
      for await (const chunk of client.streamChatCompletions({
        model: 'openai/gpt-4o',
        messages,
        max_tokens: 400,
        temperature: 0.5
      })) {
        if (chunk.choices[0]?.message?.content) {
          const content = chunk.choices[0].message.content;
          fullResponse += content;
          process.stdout.write(content);
          
          // Simulate occasional network issues
          if (Math.random() < 0.1) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      }
    } catch (streamError) {
      errorCount++;
      console.log(`\n⚠️  Stream error (${errorCount}): ${streamError instanceof Error ? streamError.message : 'Unknown error'}`);
      
      // Attempt recovery
      if (errorCount < 3) {
        console.log('🔄 Attempting recovery...');
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Retry with a simpler request
        const recoveryMessages: ChatMessage[] = [
          {
            role: 'user',
            content: 'Continue explaining TypeScript benefits.'
          }
        ];
        
        for await (const chunk of client.streamChatCompletions({
          model: 'openai/gpt-4o-mini',
          messages: recoveryMessages,
          max_tokens: 200,
          temperature: 0.7
        })) {
          if (chunk.choices[0]?.message?.content) {
            const content = chunk.choices[0].message.content;
            fullResponse += content;
            process.stdout.write(content);
          }
        }
      }
    }

    console.log('\n\n📊 Streaming with Error Handling Complete:');
    console.log(`📝 Response length: ${fullResponse.length} characters`);
    console.log(`❌ Errors encountered: ${errorCount}`);
    console.log(`✅ Recovery successful: ${errorCount < 3}`);

  } catch (error) {
    console.error('❌ Fatal error in streaming with error handling:', error);
    throw error;
  }
}

/**
 * Multiple concurrent streams
 */
export async function concurrentStreamingExample(): Promise<void> {
  console.log('\n🚀 Concurrent Streaming Example');
  console.log('='.repeat(40));

  const client = createRahyanaClient({
    apiKey: API_KEY,
    baseUrl: BASE_URL
  });

  try {
    const topics = [
      'TypeScript interfaces',
      'TypeScript generics',
      'TypeScript decorators',
      'TypeScript modules'
    ];

    console.log('\n📝 Concurrent Streaming Responses:');
    
    const streamPromises = topics.map(async (topic, index) => {
      const messages: ChatMessage[] = [
        {
          role: 'user',
          content: `Explain ${topic} in 2-3 sentences.`
        }
      ];

      console.log(`\n🔍 Stream ${index + 1} (${topic}):`);
      console.log('🤖 Assistant: ', { end: '' });

      let response = '';
      
      try {
        for await (const chunk of client.streamChatCompletions({
          model: 'openai/gpt-4o-mini',
          messages,
          max_tokens: 100,
          temperature: 0.5
        })) {
          if (chunk.choices[0]?.message?.content) {
            const content = chunk.choices[0].message.content;
            response += content;
            process.stdout.write(content);
            await new Promise(resolve => setTimeout(resolve, 20));
          }
        }
      } catch (error) {
        console.log(`\n❌ Stream ${index + 1} failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        return null;
      }

      console.log(`\n✅ Stream ${index + 1} complete`);
      return { topic, response };
    });

    const results = await Promise.allSettled(streamPromises);
    const successful = results.filter(r => r.status === 'fulfilled' && r.value !== null).length;
    const failed = results.filter(r => r.status === 'rejected' || r.value === null).length;

    console.log('\n📊 Concurrent Streaming Results:');
    console.log(`✅ Successful streams: ${successful}`);
    console.log(`❌ Failed streams: ${failed}`);
    console.log(`📈 Success rate: ${(successful / topics.length * 100).toFixed(1)}%`);

  } catch (error) {
    console.error('❌ Error in concurrent streaming example:', error);
    throw error;
  }
}

// Main execution function
async function main(): Promise<void> {
  try {
    await basicStreamingExample();
    await advancedStreamingExample();
    await streamingWithErrorHandling();
    await concurrentStreamingExample();
    
    console.log('\n🎉 All streaming examples completed successfully!');
  } catch (error) {
    console.error('💥 Fatal error:', error);
    process.exit(1);
  }
}

// Run the example if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
