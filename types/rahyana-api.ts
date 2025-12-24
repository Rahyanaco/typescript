/**
 * TypeScript types and interfaces for Rahyana AI API
 * Complete type definitions for all API endpoints and responses
 */

// Base API Configuration
export interface RahyanaConfig {
  apiKey: string;
  baseUrl: string;
  timeout?: number;
  retries?: number;
}

// Chat Completions Types
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | ChatContent[];
}

export interface ChatContent {
  type: 'text' | 'image_url' | 'audio_url' | 'file_url';
  text?: string;
  image_url?: {
    url: string;
    detail?: 'low' | 'high' | 'auto';
  };
  audio_url?: {
    url: string;
    detail?: 'low' | 'high' | 'auto';
  };
  file_url?: {
    url: string;
    detail?: 'low' | 'high' | 'auto';
  };
}

export interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  max_tokens?: number;
  temperature?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  stop?: string | string[];
  stream?: boolean;
  response_format?: {
    type: 'text' | 'json_object';
  };
  web_search_options?: {
    search: boolean;
  };
  tools?: Tool[];
  tool_choice?: 'none' | 'auto' | ToolChoice;
}

export interface Tool {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, any>;
  };
}

export interface ToolChoice {
  type: 'function';
  function: {
    name: string;
  };
}

export interface ChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: ChatChoice[];
  usage: Usage;
}

export interface ChatChoice {
  index: number;
  message: ChatMessage;
  finish_reason: 'stop' | 'length' | 'tool_calls' | 'content_filter' | null;
  tool_calls?: ToolCall[];
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface Usage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

// Completions Types
export interface CompletionRequest {
  model: string;
  prompt: string | string[];
  max_tokens?: number;
  temperature?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  stop?: string | string[];
  stream?: boolean;
  suffix?: string;
  echo?: boolean;
  logprobs?: number;
  best_of?: number;
  user?: string;
}

export interface CompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: CompletionChoice[];
  usage: Usage;
}

export interface CompletionChoice {
  text: string;
  index: number;
  logprobs: any;
  finish_reason: 'stop' | 'length' | 'content_filter' | null;
}

// Models Types
export interface Model {
  id: string;
  object: string;
  created: number;
  owned_by: string;
  permission: Permission[];
  root: string;
  parent: string | null;
}

export interface Permission {
  id: string;
  object: string;
  created: number;
  allow_create_engine: boolean;
  allow_sampling: boolean;
  allow_logprobs: boolean;
  allow_search_indices: boolean;
  allow_view: boolean;
  allow_fine_tuning: boolean;
  organization: string;
  group: string | null;
  is_blocking: boolean;
}

export interface ModelsResponse {
  object: string;
  data: Model[];
}

// Error Types
export interface RahyanaError {
  error: {
    message: string;
    type: string;
    param?: string;
    code?: string;
  };
}

// AI Tool Types
export interface AITestGeneratorConfig {
  apiKey: string;
  baseUrl: string;
  testSuites?: TestSuite[];
  coverage?: CoverageReport;
}

export interface TestSuite {
  id: string;
  name: string;
  tests: Test[];
  coverage: number;
}

export interface Test {
  id: string;
  name: string;
  type: 'unit' | 'integration' | 'security' | 'performance';
  status: 'pass' | 'fail' | 'pending';
  duration: number;
  error?: string;
}

export interface CoverageReport {
  total: number;
  covered: number;
  percentage: number;
  files: FileCoverage[];
}

export interface FileCoverage {
  file: string;
  lines: number;
  covered: number;
  percentage: number;
}

// Performance Monitoring Types
export interface PerformanceMetric {
  timestamp: Date;
  endpoint: string;
  method: string;
  responseTime: number;
  success: boolean;
  statusCode?: number;
  size?: number;
  error?: string;
}

export interface PerformanceAlert {
  type: 'performance' | 'error' | 'warning';
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
}

export interface PerformanceReport {
  timestamp: Date;
  summary: {
    totalRequests: number;
    successRate: number;
    avgResponseTime: number;
    activeAlerts: number;
  };
  analysis: string;
  alerts: PerformanceAlert[];
  recommendations: string;
}

// Documentation Generator Types
export interface ProjectInfo {
  name: string;
  description: string;
  features: string[];
  technologies: string[];
  installation?: string;
  usage?: string;
  version?: string;
  author?: string;
  license?: string;
}

export interface ApiEndpoint {
  method: string;
  path: string;
  description: string;
  parameters?: Parameter[];
  requestBody?: RequestBody;
  responses?: Response[];
}

export interface Parameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
  example?: any;
}

export interface RequestBody {
  type: string;
  description: string;
  schema: Record<string, any>;
  example?: any;
}

export interface Response {
  status: number;
  description: string;
  schema: Record<string, any>;
  example?: any;
}

// Code Review Types
export interface CodeReview {
  timestamp: Date;
  code: string;
  language: string;
  review: string;
  score: number;
}

export interface SecurityIssue {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  line?: number;
  suggestion: string;
}

export interface PerformanceIssue {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  suggestion: string;
}

// CI/CD Types
export interface PipelineConfig {
  name: string;
  language: string;
  framework: string;
  version?: string;
  dependencies?: string[];
  scripts?: Record<string, string>;
  environment?: Record<string, string>;
}

export interface DeploymentConfig {
  strategy: 'blue-green' | 'canary' | 'rolling' | 'recreate';
  replicas: number;
  resources: {
    cpu: string;
    memory: string;
  };
  healthCheck: {
    path: string;
    port: number;
    interval: number;
  };
}

export interface LogEntry {
  timestamp: Date;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  source: string;
  metadata?: Record<string, any>;
}

// Utility Types
export type ModelType = 'gpt-5' | 'gpt-4o' | 'gpt-4o-mini' | 'gpt-4-turbo' | 'claude-sonnet-4.5' | 'claude-haiku' | 'gemini-2.0-flash' | 'gemini-pro';

export type Language = 'javascript' | 'typescript' | 'python' | 'java' | 'csharp' | 'go' | 'rust' | 'php' | 'ruby';

export type Framework = 'react' | 'vue' | 'angular' | 'express' | 'fastapi' | 'spring' | 'aspnet' | 'gin' | 'actix' | 'laravel' | 'rails';

export type TestFramework = 'jest' | 'mocha' | 'vitest' | 'pytest' | 'unittest' | 'junit' | 'nunit' | 'xunit' | 'go-test' | 'cargo-test' | 'phpunit' | 'rspec';

// Response Types
export type ApiResponse<T> = T | RahyanaError;

export type StreamResponse = AsyncIterable<ChatCompletionResponse | CompletionResponse>;

// Configuration Types
export interface ClientConfig {
  apiKey: string;
  baseUrl: string;
  timeout?: number;
  retries?: number;
  headers?: Record<string, string>;
  userAgent?: string;
}

export interface RequestOptions {
  timeout?: number;
  retries?: number;
  headers?: Record<string, string>;
}
