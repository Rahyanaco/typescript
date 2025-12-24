/**
 * Rahyana AI API - AI Automation Suite (TypeScript)
 * 
 * This example demonstrates an AI automation suite with full type safety.
 * Features:
 * - Task management
 * - Priority analysis
 * - Automated workflows
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx advanced-examples/ai-automation-suite.ts
 * 
 * @file advanced-examples/ai-automation-suite.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: Date;
}

class AIAutomationSuite {
  private client: ReturnType<typeof createRahyanaClient>;
  private tasks: Task[] = [];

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
   * Create a new task with AI priority analysis
   */
  async createTask(taskData: { title: string; description: string; priority?: 'low' | 'medium' | 'high' }): Promise<Task> {
    const task: Task = {
      id: Date.now().toString(),
      title: taskData.title,
      description: taskData.description,
      priority: taskData.priority || 'medium',
      status: 'pending',
      createdAt: new Date()
    };

    // Analyze priority with AI
    const priorityAnalysis = await this.analyzeTaskPriority(task);
    console.log('📊 Priority Analysis:', priorityAnalysis);

    this.tasks.push(task);
    console.log(`✅ Task created: ${task.title}`);
    return task;
  }

  /**
   * Analyze task priority using AI
   */
  private async analyzeTaskPriority(task: Task): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a project management expert specializing in task prioritization.'
      },
      {
        role: 'user',
        content: `Analyze the priority of this task:\n\nTitle: ${task.title}\nDescription: ${task.description}\n\nProvide a priority score from 1-10 and reasoning.`
      }
    ];

    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages,
      max_tokens: 150,
      temperature: 0.3
    });

    const content = response.choices[0]?.message?.content;
    return typeof content === 'string' ? content : JSON.stringify(content);
  }
}

/**
 * Main function to demonstrate automation suite
 */
async function main(): Promise<void> {
  console.log('🚀 Starting AI Automation Suite Example (TypeScript)');
  console.log('='.repeat(60));

  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key. Set RAHYANA_API_KEY environment variable.');
  }

  try {
    const suite = new AIAutomationSuite(API_KEY, BASE_URL);
    
    await suite.createTask({
      title: 'Implement user authentication',
      description: 'Add secure login and registration functionality',
      priority: 'high'
    });

    console.log('\n✅ Automation suite example completed!');
  } catch (error) {
    console.error('❌ Example failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('ai-automation-suite.ts') || process.argv[1]?.endsWith('ai-automation-suite.js')) {
  main();
}

