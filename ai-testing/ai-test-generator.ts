/**
 * Rahyana AI API - AI Test Generator (TypeScript)
 * 
 * Intelligent test generation system with full type safety.
 * Features:
 * - Type-safe test generation
 * - Multiple testing frameworks
 * - Security testing
 * - Performance testing
 * - Code coverage analysis
 * - Test data generation
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig, Language, TestFramework } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE'; // Replace with your API key or use RAHYANA_API_KEY env var
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

// Test Types
export type TestType = 'unit' | 'integration' | 'security' | 'performance' | 'e2e' | 'api';
export type TestStatus = 'pass' | 'fail' | 'pending' | 'skipped' | 'error';

// Test Generation Interfaces
export interface TestRequest {
  sourceCode: string;
  language: Language;
  framework: TestFramework;
  testType: TestType;
  coverage?: boolean;
  security?: boolean;
  performance?: boolean;
  mockData?: boolean;
  customInstructions?: string;
}

export interface GeneratedTest {
  id: string;
  name: string;
  type: TestType;
  framework: TestFramework;
  code: string;
  description: string;
  testCases: TestCase[];
  setup?: string;
  teardown?: string;
  mocks?: MockDefinition[];
  assertions: number;
  createdAt: Date;
  estimatedDuration: number;
}

export interface TestCase {
  name: string;
  description: string;
  code: string;
  expectedResult: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  tags: string[];
}

export interface MockDefinition {
  name: string;
  type: string;
  implementation: string;
  returnValue?: any;
  sideEffects?: string[];
}

export interface SecurityTest {
  vulnerability: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  testCode: string;
  remediation: string;
  owaspCategory?: string;
}

export interface PerformanceTest {
  metric: string;
  threshold: number;
  unit: 'ms' | 's' | 'ops/s' | 'mb';
  testCode: string;
  description: string;
}

export interface TestReport {
  id: string;
  totalTests: number;
  passed: number;
  failed: number;
  skipped: number;
  coverage: number;
  securityIssues: SecurityTest[];
  performanceIssues: PerformanceTest[];
  generatedAt: Date;
  duration: number;
  recommendations: string[];
}

export class AITestGenerator {
  private client: ReturnType<typeof createRahyanaClient>;
  private generatedTests: GeneratedTest[];
  private testReports: TestReport[];

  constructor(config: ClientConfig) {
    this.client = createRahyanaClient({
      ...DEFAULT_CONFIG,
      ...config
    });
    this.generatedTests = [];
    this.testReports = [];
  }

  /**
   * Generate comprehensive tests
   */
  async generateTests(request: TestRequest): Promise<GeneratedTest[]> {
    const startTime = Date.now();
    
    try {
      const tests: GeneratedTest[] = [];
      
      // Generate unit tests
      if (request.testType === 'unit' || request.testType === 'integration') {
        const unitTests = await this.generateUnitTests(request);
        tests.push(...unitTests);
      }
      
      // Generate security tests
      if (request.security || request.testType === 'security') {
        const securityTests = await this.generateSecurityTests(request);
        tests.push(...securityTests);
      }
      
      // Generate performance tests
      if (request.performance || request.testType === 'performance') {
        const performanceTests = await this.generatePerformanceTests(request);
        tests.push(...performanceTests);
      }
      
      // Generate integration tests
      if (request.testType === 'integration' || request.testType === 'api') {
        const integrationTests = await this.generateIntegrationTests(request);
        tests.push(...integrationTests);
      }
      
      // Generate E2E tests
      if (request.testType === 'e2e') {
        const e2eTests = await this.generateE2ETests(request);
        tests.push(...e2eTests);
      }
      
      this.generatedTests.push(...tests);
      
      const duration = Date.now() - startTime;
      console.log(`✅ Generated ${tests.length} tests in ${duration}ms`);
      
      return tests;

    } catch (error) {
      console.error('Error generating tests:', error);
      throw new Error(`Test generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate unit tests
   */
  async generateUnitTests(request: TestRequest): Promise<GeneratedTest[]> {
    const prompt = this.buildUnitTestPrompt(request);
    
    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages: [
        {
          role: 'system',
          content: this.getTestSystemPrompt(request.language, request.framework)
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.3
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content !== 'string') {
      throw new Error('Invalid response: Content is not a string');
    }
    return this.parseTestResponse(content, request, 'unit');
  }

  /**
   * Generate security tests
   */
  async generateSecurityTests(request: TestRequest): Promise<GeneratedTest[]> {
    const prompt = this.buildSecurityTestPrompt(request);
    
    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages: [
        {
          role: 'system',
          content: this.getSecuritySystemPrompt(request.language, request.framework)
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.2
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content !== 'string') {
      throw new Error('Invalid response: Content is not a string');
    }
    return this.parseTestResponse(content, request, 'security');
  }

  /**
   * Generate performance tests
   */
  async generatePerformanceTests(request: TestRequest): Promise<GeneratedTest[]> {
    const prompt = this.buildPerformanceTestPrompt(request);
    
    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages: [
        {
          role: 'system',
          content: this.getPerformanceSystemPrompt(request.language, request.framework)
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.3
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content !== 'string') {
      throw new Error('Invalid response: Content is not a string');
    }
    return this.parseTestResponse(content, request, 'performance');
  }

  /**
   * Generate integration tests
   */
  async generateIntegrationTests(request: TestRequest): Promise<GeneratedTest[]> {
    const prompt = this.buildIntegrationTestPrompt(request);
    
    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages: [
        {
          role: 'system',
          content: this.getIntegrationSystemPrompt(request.language, request.framework)
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.4
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content !== 'string') {
      throw new Error('Invalid response: Content is not a string');
    }
    return this.parseTestResponse(content, request, 'integration');
  }

  /**
   * Generate E2E tests
   */
  async generateE2ETests(request: TestRequest): Promise<GeneratedTest[]> {
    const prompt = this.buildE2ETestPrompt(request);
    
    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages: [
        {
          role: 'system',
          content: this.getE2ESystemPrompt(request.language, request.framework)
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.4
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content !== 'string') {
      throw new Error('Invalid response: Content is not a string');
    }
    return this.parseTestResponse(content, request, 'e2e');
  }

  /**
   * Generate test data
   */
  async generateTestData(schema: Record<string, any>, count: number = 10): Promise<any[]> {
    const prompt = `Generate ${count} test data objects based on this schema:
    
    \`\`\`json
    ${JSON.stringify(schema, null, 2)}
    \`\`\`
    
    Requirements:
    - Realistic and varied data
    - Edge cases included
    - Invalid data for negative testing
    - Return as JSON array`;

    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are an expert in generating test data. Create realistic, varied test data that covers normal and edge cases.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 1500,
      temperature: 0.7
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content !== 'string') {
      return [];
    }
    try {
      return JSON.parse(content);
    } catch {
      return [];
    }
  }

  /**
   * Analyze code coverage
   */
  async analyzeCoverage(sourceCode: string, testCode: string): Promise<{
    coverage: number;
    uncoveredLines: number[];
    recommendations: string[];
  }> {
    const prompt = `Analyze code coverage for this source code and test code:
    
    Source Code:
    \`\`\`typescript
    ${sourceCode}
    \`\`\`
    
    Test Code:
    \`\`\`typescript
    ${testCode}
    \`\`\`
    
    Provide:
    - Coverage percentage
    - Uncovered line numbers
    - Recommendations for improvement`;

    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are an expert in code coverage analysis. Analyze test coverage and provide actionable recommendations.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.3
    });

    // Parse response (simplified)
    const content = response.choices[0]?.message?.content;
    if (typeof content !== 'string') {
      return {
        coverage: 0,
        uncoveredLines: [],
        recommendations: []
      };
    }
    const coverageMatch = content.match(/coverage[:\s]*(\d+)%/i);
    const coverage = coverageMatch && coverageMatch[1] ? parseInt(coverageMatch[1]) : 0;
    
    return {
      coverage,
      uncoveredLines: [],
      recommendations: content.split('\n').filter(line => line.includes('recommendation'))
    };
  }

  /**
   * Generate test report
   */
  async generateTestReport(tests: GeneratedTest[]): Promise<TestReport> {
    const report: TestReport = {
      id: `report_${Date.now()}`,
      totalTests: tests.length,
      passed: 0,
      failed: 0,
      skipped: 0,
      coverage: 0,
      securityIssues: [],
      performanceIssues: [],
      generatedAt: new Date(),
      duration: 0,
      recommendations: []
    };

    // Analyze tests
    for (const test of tests) {
      if (test.type === 'security') {
        // Extract security issues
        const securityIssues = this.extractSecurityIssues(test);
        report.securityIssues.push(...securityIssues);
      }
      
      if (test.type === 'performance') {
        // Extract performance issues
        const performanceIssues = this.extractPerformanceIssues(test);
        report.performanceIssues.push(...performanceIssues);
      }
    }

    // Generate recommendations
    report.recommendations = await this.generateRecommendations(tests);

    this.testReports.push(report);
    return report;
  }

  /**
   * Get generated tests
   */
  getGeneratedTests(): GeneratedTest[] {
    return [...this.generatedTests];
  }

  /**
   * Get test reports
   */
  getTestReports(): TestReport[] {
    return [...this.testReports];
  }

  // Private helper methods
  private buildUnitTestPrompt(request: TestRequest): string {
    return `Generate comprehensive unit tests for this ${request.language} code using ${request.framework}:

\`\`\`${request.language}
${request.sourceCode}
\`\`\`

Requirements:
- Test all functions and methods
- Include edge cases and error conditions
- Use proper mocking
- Include setup and teardown
- Add descriptive test names
- Include assertions for all expected behaviors
${request.customInstructions ? `\nCustom instructions: ${request.customInstructions}` : ''}`;
  }

  private buildSecurityTestPrompt(request: TestRequest): string {
    return `Generate security tests for this ${request.language} code using ${request.framework}:

\`\`\`${request.language}
${request.sourceCode}
\`\`\`

Focus on:
- SQL injection
- XSS vulnerabilities
- Authentication bypass
- Authorization flaws
- Input validation
- Data exposure
- OWASP Top 10 vulnerabilities`;
  }

  private buildPerformanceTestPrompt(request: TestRequest): string {
    return `Generate performance tests for this ${request.language} code using ${request.framework}:

\`\`\`${request.language}
${request.sourceCode}
\`\`\`

Focus on:
- Response time thresholds
- Memory usage
- CPU utilization
- Throughput
- Load testing
- Stress testing`;
  }

  private buildIntegrationTestPrompt(request: TestRequest): string {
    return `Generate integration tests for this ${request.language} code using ${request.framework}:

\`\`\`${request.language}
${request.sourceCode}
\`\`\`

Focus on:
- API endpoints
- Database interactions
- External service integration
- Data flow
- Error handling`;
  }

  private buildE2ETestPrompt(request: TestRequest): string {
    return `Generate end-to-end tests for this ${request.language} code using ${request.framework}:

\`\`\`${request.language}
${request.sourceCode}
\`\`\`

Focus on:
- User workflows
- Complete user journeys
- UI interactions
- Cross-browser compatibility
- Mobile responsiveness`;
  }

  private getTestSystemPrompt(language: Language, framework: TestFramework): string {
    return `You are an expert in ${language} testing using ${framework}. 
    Generate comprehensive, well-structured tests that follow best practices.
    Include proper setup, teardown, mocking, and assertions.`;
  }

  private getSecuritySystemPrompt(language: Language, framework: TestFramework): string {
    return `You are a security testing expert specializing in ${language} and ${framework}.
    Generate security tests that identify vulnerabilities and security flaws.
    Focus on OWASP Top 10 and common security issues.`;
  }

  private getPerformanceSystemPrompt(language: Language, framework: TestFramework): string {
    return `You are a performance testing expert specializing in ${language} and ${framework}.
    Generate performance tests that measure and validate system performance.
    Include benchmarks, thresholds, and performance metrics.`;
  }

  private getIntegrationSystemPrompt(language: Language, framework: TestFramework): string {
    return `You are an integration testing expert specializing in ${language} and ${framework}.
    Generate integration tests that validate system components working together.
    Focus on API testing, database integration, and external service integration.`;
  }

  private getE2ESystemPrompt(language: Language, framework: TestFramework): string {
    return `You are an end-to-end testing expert specializing in ${language} and ${framework}.
    Generate E2E tests that validate complete user workflows.
    Focus on user experience and business-critical paths.`;
  }

  private parseTestResponse(content: string, request: TestRequest, type: TestType): GeneratedTest[] {
    // Simplified parsing - in a real implementation, this would be more sophisticated
    const test: GeneratedTest = {
      id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: `${type} test for ${request.language}`,
      type,
      framework: request.framework,
      code: content,
      description: `Generated ${type} test`,
      testCases: [],
      assertions: 0,
      createdAt: new Date(),
      estimatedDuration: 1000
    };

    return [test];
  }

  private extractSecurityIssues(test: GeneratedTest): SecurityTest[] {
    // Simplified extraction
    return [];
  }

  private extractPerformanceIssues(test: GeneratedTest): PerformanceTest[] {
    // Simplified extraction
    return [];
  }

  private async generateRecommendations(tests: GeneratedTest[]): Promise<string[]> {
    const prompt = `Based on these generated tests, provide recommendations for improvement:
    
    ${tests.map(t => `${t.type} test: ${t.name}`).join('\n')}
    
    Provide 3-5 actionable recommendations.`;

    const response = await this.client.chatCompletions({
      model: 'openai/gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 500,
      temperature: 0.5
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content !== 'string') {
      return [];
    }
    return content.split('\n').filter(line => line.trim());
  }
}

// Example usage and demonstration
async function demonstrateTestGenerator(): Promise<void> {
  console.log('🚀 Starting AI Test Generator Example (TypeScript)');
  console.log('='.repeat(60));

  const generator = new AITestGenerator({
    apiKey: API_KEY,
    baseUrl: BASE_URL
  });

  try {
    // Example 1: Unit tests
    console.log('\n🧪 Example 1: Unit Test Generation');
    const unitTests = await generator.generateTests({
      sourceCode: `
        export class Calculator {
          add(a: number, b: number): number {
            return a + b;
          }
          
          divide(a: number, b: number): number {
            if (b === 0) throw new Error('Division by zero');
            return a / b;
          }
        }
      `,
      language: 'typescript',
      framework: 'jest',
      testType: 'unit',
      coverage: true
    });

    console.log(`✅ Generated ${unitTests.length} unit tests`);

    // Example 2: Security tests
    console.log('\n🔒 Example 2: Security Test Generation');
    const securityTests = await generator.generateTests({
      sourceCode: `
        export function processUserInput(input: string): string {
          return input.replace(/<script>/g, '');
        }
      `,
      language: 'typescript',
      framework: 'jest',
      testType: 'security'
    });

    console.log(`✅ Generated ${securityTests.length} security tests`);

    // Example 3: Test data generation
    console.log('\n📊 Example 3: Test Data Generation');
    const testData = await generator.generateTestData({
      name: 'string',
      age: 'number',
      email: 'string',
      isActive: 'boolean'
    }, 5);

    console.log(`✅ Generated ${testData.length} test data objects`);
    console.log('Sample data:', testData[0]);

    // Example 4: Test report
    console.log('\n📋 Example 4: Test Report Generation');
    const allTests = [...unitTests, ...securityTests];
    const report = await generator.generateTestReport(allTests);
    
    console.log('✅ Test report generated:');
    console.log(`📊 Total tests: ${report.totalTests}`);
    console.log(`🔒 Security issues: ${report.securityIssues.length}`);
    console.log(`⚡ Performance issues: ${report.performanceIssues.length}`);
    console.log(`💡 Recommendations: ${report.recommendations.length}`);

    console.log('\n✅ All test generation examples completed successfully!');

  } catch (error) {
    console.error('❌ Error in test generator example:', error);
    throw error;
  }
}

// Main execution function
async function main(): Promise<void> {
  try {
    await demonstrateTestGenerator();
    console.log('\n🎉 AI Test Generator TypeScript example completed!');
  } catch (error) {
    console.error('💥 Fatal error:', error);
    process.exit(1);
  }
}

// Run the example if this file is executed directly
if (require.main === module || process.argv[1]?.endsWith('ai-test-generator.ts') || process.argv[1]?.endsWith('ai-test-generator.js')) {
  main();
}
