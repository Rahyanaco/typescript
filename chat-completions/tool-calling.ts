/**
 * Rahyana AI API - Tool Calling (TypeScript)
 * 
 * This example demonstrates how to use tool calling functionality with the Rahyana API
 * to enable the AI to call external functions and tools.
 * Features:
 * - Type-safe tool calling
 * - Function execution
 * - Tool response handling
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx chat-completions/tool-calling.ts
 * 
 * @file chat-completions/tool-calling.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig, Tool } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

// Sample tool functions
const tools = {
  get_weather: (location: string): Record<string, string> => {
    const weatherData: Record<string, Record<string, string>> = {
      'تهران': { temperature: '25°C', condition: 'آفتابی', humidity: '60%' },
      'اصفهان': { temperature: '28°C', condition: 'ابری', humidity: '45%' },
      'شیراز': { temperature: '30°C', condition: 'گرم', humidity: '35%' }
    };
    
    return weatherData[location] || { temperature: 'نامشخص', condition: 'نامشخص', humidity: 'نامشخص' };
  },
  
  calculate: (expression: string): Record<string, unknown> => {
    try {
      // Simple calculator - in production, use a proper math parser
      // eslint-disable-next-line no-eval
      const result = eval(expression);
      return { result: result, expression: expression };
    } catch (error) {
      return { error: 'عبارت ریاضی نامعتبر است', expression: expression };
    }
  },
  
  get_time: (): Record<string, string | number> => {
    const now = new Date();
    return {
      time: now.toLocaleTimeString('fa-IR'),
      date: now.toLocaleDateString('fa-IR'),
      timestamp: now.getTime()
    };
  }
};

/**
 * Example using tool calling functionality
 * 
 * @param userMessage - User message that may trigger tool calls
 * @returns The final AI response after tool execution
 * @throws Error if the API request fails or response is invalid
 */
export async function toolCallingExample(
  userMessage: string = 'آب و هوای تهران چطور است؟ همچنین 15 + 27 را محاسبه کنید و زمان فعلی را بگویید.'
): Promise<string> {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key. Set RAHYANA_API_KEY environment variable.');
  }

  const config: ClientConfig = {
    ...DEFAULT_CONFIG,
    apiKey: API_KEY,
    baseUrl: BASE_URL,
    timeout: 30000,
    retries: 3
  };

  const client = createRahyanaClient(config);

  try {
    const toolsDefinition: Tool[] = [
      {
        type: 'function',
        function: {
          name: 'get_weather',
          description: 'دریافت اطلاعات آب و هوا برای یک شهر',
          parameters: {
            type: 'object',
            properties: {
              location: {
                type: 'string',
                description: 'نام شهر'
              }
            },
            required: ['location']
          }
        }
      },
      {
        type: 'function',
        function: {
          name: 'calculate',
          description: 'محاسبه عبارت ریاضی',
          parameters: {
            type: 'object',
            properties: {
              expression: {
                type: 'string',
                description: 'عبارت ریاضی برای محاسبه'
              }
            },
            required: ['expression']
          }
        }
      },
      {
        type: 'function',
        function: {
          name: 'get_time',
          description: 'دریافت زمان و تاریخ فعلی',
          parameters: {
            type: 'object',
            properties: {},
            required: []
          }
        }
      }
    ];

    const messages: ChatMessage[] = [
      {
        role: 'user',
        content: userMessage
      }
    ];

    // First request - AI may request tool calls
    const response1 = await client.chatCompletions({
      model: 'openai/gpt-4o',
      messages,
      tools: toolsDefinition,
      tool_choice: 'auto',
      stream: false,
      temperature: 0.7,
      max_tokens: 500
    });

    if (!response1.choices || !Array.isArray(response1.choices) || response1.choices.length === 0) {
      throw new Error('Invalid response: Missing or empty choices array');
    }

    const choice = response1.choices[0];
    messages.push(choice.message);

    // Execute tool calls if any
    if (choice.message.tool_calls && Array.isArray(choice.message.tool_calls)) {
      console.log('🔧 Executing tool calls...');
      
      for (const toolCall of choice.message.tool_calls) {
        const functionName = toolCall.function.name;
        const functionArgs = JSON.parse(toolCall.function.arguments);
        
        console.log(`📞 Calling tool: ${functionName}`, functionArgs);
        
        let toolResult: Record<string, unknown>;
        if (functionName === 'get_weather') {
          toolResult = tools.get_weather(functionArgs.location);
        } else if (functionName === 'calculate') {
          toolResult = tools.calculate(functionArgs.expression);
        } else if (functionName === 'get_time') {
          toolResult = tools.get_time();
        } else {
          toolResult = { error: `Unknown tool: ${functionName}` };
        }
        
        messages.push({
          role: 'tool',
          content: JSON.stringify(toolResult),
          tool_call_id: toolCall.id
        } as ChatMessage);
      }

      // Second request - AI processes tool results
      const response2 = await client.chatCompletions({
        model: 'openai/gpt-4o',
        messages,
        tools: toolsDefinition,
        stream: false,
        temperature: 0.7,
        max_tokens: 500
      });

      if (!response2.choices || !Array.isArray(response2.choices) || response2.choices.length === 0) {
        throw new Error('Invalid response: Missing or empty choices array');
      }

      const finalContent = response2.choices[0]?.message?.content;
      if (typeof finalContent === 'string') {
        console.log('✅ Final Response:');
        console.log('🤖 Assistant:', finalContent);
        return finalContent;
      } else {
        throw new Error('Invalid response: Content is not a string');
      }
    } else {
      // No tool calls needed
      const content = choice.message.content;
      if (typeof content === 'string') {
        console.log('✅ Response:');
        console.log('🤖 Assistant:', content);
        return content;
      } else {
        throw new Error('Invalid response: Content is not a string');
      }
    }
  } catch (error) {
    console.error('❌ Error:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * Main function to demonstrate tool calling
 */
async function main(): Promise<void> {
  console.log('🚀 Starting Tool Calling Example (TypeScript)');
  console.log('='.repeat(60));

  try {
    await toolCallingExample();
    console.log('\n✅ Tool calling example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('tool-calling.ts') || process.argv[1]?.endsWith('tool-calling.js')) {
  main();
}

