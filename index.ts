#!/usr/bin/env tsx

/**
 * Rahyana AI API - TypeScript Examples Index
 * 
 * Main entry point for all TypeScript examples with type safety.
 * Features:
 * - Interactive example selection
 * - Type-safe execution
 * - Comprehensive error handling
 * - Performance monitoring
 * - Example categorization
 */

import { readFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Example categories and their descriptions
interface ExampleCategory {
  name: string;
  description: string;
  examples: Example[];
}

interface Example {
  name: string;
  file: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  features: string[];
  estimatedTime: number; // in minutes
}

const examples: ExampleCategory[] = [
  {
    name: 'Chat Completions',
    description: 'Basic and advanced chat completion examples with type safety',
    examples: [
      {
        name: 'Basic Chat',
        file: 'chat-completions/basic-chat.ts',
        description: 'Simple chat completions with TypeScript types',
        category: 'chat-completions',
        difficulty: 'beginner',
        features: ['Type safety', 'Error handling', 'Multiple models', 'JSON responses'],
        estimatedTime: 5
      },
      {
        name: 'Streaming Chat',
        file: 'chat-completions/streaming-chat.ts',
        description: 'Real-time streaming chat with progress tracking',
        category: 'chat-completions',
        difficulty: 'intermediate',
        features: ['Streaming', 'Progress tracking', 'Error recovery', 'Concurrent streams'],
        estimatedTime: 8
      }
    ]
  },
  {
    name: 'Real-world Projects',
    description: 'Production-ready applications with comprehensive TypeScript support',
    examples: [
      {
        name: 'AI Content Generator',
        file: 'real-world-projects/ai-content-generator.ts',
        description: 'Complete content generation system with analytics',
        category: 'real-world-projects',
        difficulty: 'advanced',
        features: ['Content generation', 'SEO optimization', 'Multi-language', 'Analytics'],
        estimatedTime: 15
      }
    ]
  },
  {
    name: 'AI-Powered Tools',
    description: 'Intelligent development tools with TypeScript type safety',
    examples: [
      {
        name: 'AI Test Generator',
        file: 'ai-testing/ai-test-generator.ts',
        description: 'Intelligent test generation with multiple frameworks',
        category: 'ai-testing',
        difficulty: 'advanced',
        features: ['Test generation', 'Security testing', 'Performance testing', 'Coverage analysis'],
        estimatedTime: 12
      }
    ]
  }
];

/**
 * Display welcome message and available examples
 */
function displayWelcome(): void {
  console.log('🚀 Rahyana AI API - TypeScript Examples');
  console.log('='.repeat(50));
  console.log('Type-safe AI development with comprehensive examples');
  console.log('Built with TypeScript for enhanced developer experience');
  console.log('='.repeat(50));
  console.log();
}

/**
 * Display all available examples
 */
function displayExamples(): void {
  console.log('📚 Available Examples:');
  console.log();

  examples.forEach((category, categoryIndex) => {
    console.log(`${categoryIndex + 1}. ${category.name}`);
    console.log(`   ${category.description}`);
    console.log();

    category.examples.forEach((example, exampleIndex) => {
      const difficultyEmoji = {
        beginner: '🟢',
        intermediate: '🟡',
        advanced: '🔴'
      }[example.difficulty];

      console.log(`   ${categoryIndex + 1}.${exampleIndex + 1} ${example.name} ${difficultyEmoji}`);
      console.log(`      ${example.description}`);
      console.log(`      ⏱️  ${example.estimatedTime} min | 🎯 ${example.features.join(', ')}`);
      console.log();
    });
  });
}

/**
 * Run a specific example
 */
async function runExample(categoryIndex: number, exampleIndex: number): Promise<void> {
  const category = examples[categoryIndex];
  if (!category) {
    throw new Error('Invalid category index');
  }

  const example = category.examples[exampleIndex];
  if (!example) {
    throw new Error('Invalid example index');
  }

  console.log(`🚀 Running: ${example.name}`);
  console.log('='.repeat(40));
  console.log(`📝 Description: ${example.description}`);
  console.log(`🎯 Features: ${example.features.join(', ')}`);
  console.log(`⏱️  Estimated time: ${example.estimatedTime} minutes`);
  console.log();

  const startTime = Date.now();

  try {
    // Dynamic import of the example
    const examplePath = join(__dirname, example.file);
    const exampleModule = await import(examplePath);
    
    // Look for main function or default export
    const mainFunction = exampleModule.main || exampleModule.default;
    
    if (typeof mainFunction === 'function') {
      await mainFunction();
    } else {
      console.log('⚠️  No main function found in example');
    }

    const duration = Date.now() - startTime;
    console.log(`\n✅ Example completed in ${(duration / 1000).toFixed(2)}s`);

  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`\n❌ Example failed after ${(duration / 1000).toFixed(2)}s`);
    console.error('Error:', error instanceof Error ? error.message : 'Unknown error');
    throw error;
  }
}

/**
 * Run all examples
 */
async function runAllExamples(): Promise<void> {
  console.log('🚀 Running All Examples');
  console.log('='.repeat(30));
  console.log();

  let totalPassed = 0;
  let totalFailed = 0;
  const results: Array<{ category: string; example: string; status: 'pass' | 'fail'; duration: number }> = [];

  for (let categoryIndex = 0; categoryIndex < examples.length; categoryIndex++) {
    const category = examples[categoryIndex];
    
    for (let exampleIndex = 0; exampleIndex < category.examples.length; exampleIndex++) {
      const example = category.examples[exampleIndex];
      const startTime = Date.now();
      
      try {
        console.log(`\n🧪 Testing ${category.name} - ${example.name}...`);
        await runExample(categoryIndex, exampleIndex);
        
        const duration = Date.now() - startTime;
        results.push({
          category: category.name,
          example: example.name,
          status: 'pass',
          duration
        });
        
        totalPassed++;
        console.log(`✅ ${example.name} - PASSED (${(duration / 1000).toFixed(2)}s)`);
        
      } catch (error) {
        const duration = Date.now() - startTime;
        results.push({
          category: category.name,
          example: example.name,
          status: 'fail',
          duration
        });
        
        totalFailed++;
        console.log(`❌ ${example.name} - FAILED (${(duration / 1000).toFixed(2)}s)`);
      }
    }
  }

  // Display summary
  console.log('\n📊 Test Results Summary');
  console.log('='.repeat(30));
  console.log(`✅ Passed: ${totalPassed}`);
  console.log(`❌ Failed: ${totalFailed}`);
  console.log(`📈 Success Rate: ${(totalPassed / (totalPassed + totalFailed) * 100).toFixed(1)}%`);
  
  console.log('\n📋 Detailed Results:');
  results.forEach(result => {
    const status = result.status === 'pass' ? '✅' : '❌';
    console.log(`${status} ${result.category} - ${result.example} (${(result.duration / 1000).toFixed(2)}s)`);
  });
}

/**
 * Interactive example selection
 */
async function interactiveMode(): Promise<void> {
  const readline = await import('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const question = (query: string): Promise<string> => {
    return new Promise(resolve => {
      rl.question(query, resolve);
    });
  };

  try {
    while (true) {
      console.log('\n🎯 What would you like to do?');
      console.log('1. List all examples');
      console.log('2. Run a specific example');
      console.log('3. Run all examples');
      console.log('4. Exit');
      
      const choice = await question('\nEnter your choice (1-4): ');
      
      switch (choice.trim()) {
        case '1':
          displayExamples();
          break;
          
        case '2':
          displayExamples();
          const categoryChoice = await question('\nEnter category number: ');
          const exampleChoice = await question('Enter example number: ');
          
          try {
            const categoryIndex = parseInt(categoryChoice) - 1;
            const exampleIndex = parseInt(exampleChoice) - 1;
            await runExample(categoryIndex, exampleIndex);
          } catch (error) {
            console.error('❌ Invalid selection or error running example:', error);
          }
          break;
          
        case '3':
          await runAllExamples();
          break;
          
        case '4':
          console.log('👋 Goodbye!');
          return;
          
        default:
          console.log('❌ Invalid choice. Please try again.');
      }
    }
  } finally {
    rl.close();
  }
}

/**
 * Main function
 */
async function main(): Promise<void> {
  const args = process.argv.slice(2);
  
  displayWelcome();
  
  if (args.length === 0) {
    // Interactive mode
    await interactiveMode();
  } else if (args[0] === '--list' || args[0] === '-l') {
    // List all examples
    displayExamples();
  } else if (args[0] === '--run-all' || args[0] === '-a') {
    // Run all examples
    await runAllExamples();
  } else if (args[0] === '--run' || args[0] === '-r') {
    // Run specific example
    if (args.length < 3) {
      console.error('❌ Usage: --run <category> <example>');
      process.exit(1);
    }
    
    const categoryIndex = parseInt(args[1]) - 1;
    const exampleIndex = parseInt(args[2]) - 1;
    
    try {
      await runExample(categoryIndex, exampleIndex);
    } catch (error) {
      console.error('❌ Error running example:', error);
      process.exit(1);
    }
  } else {
    console.log('❌ Unknown command. Use --help for usage information.');
    process.exit(1);
  }
}

// Run the main function
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('💥 Fatal error:', error);
    process.exit(1);
  });
}
