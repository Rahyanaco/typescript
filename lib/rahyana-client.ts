/**
 * Rahyana AI API TypeScript Client
 * Type-safe client for all Rahyana AI API endpoints
 */

import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import type {
  RahyanaConfig,
  ChatCompletionRequest,
  ChatCompletionResponse,
  CompletionRequest,
  CompletionResponse,
  ModelsResponse,
  RahyanaError,
  ClientConfig,
  RequestOptions
} from '../types/rahyana-api.js';

export class RahyanaClient {
  private client: AxiosInstance;
  private config: ClientConfig;

  constructor(config: ClientConfig) {
    this.config = {
      timeout: 30000,
      retries: 3,
      ...config
    };

    this.client = axios.create({
      baseURL: this.config.baseUrl,
      timeout: this.config.timeout,
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': this.config.userAgent || 'Rahyana-TypeScript-Client/1.0.0',
        ...this.config.headers
      }
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('❌ Request error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        console.log(`✅ ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error(`❌ ${error.response?.status} ${error.config?.url}:`, error.message);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Chat Completions - Main endpoint for conversational AI
   */
  async chatCompletions(
    request: ChatCompletionRequest,
    options?: RequestOptions
  ): Promise<ChatCompletionResponse> {
    try {
      const response = await this.makeRequest<ChatCompletionResponse>(
        'POST',
        '/chat/completions',
        request,
        options
      );
      return response;
    } catch (error) {
      throw this.handleError(error, 'Chat completions failed');
    }
  }

  /**
   * Legacy Completions - Text completion endpoint
   */
  async completions(
    request: CompletionRequest,
    options?: RequestOptions
  ): Promise<CompletionResponse> {
    try {
      const response = await this.makeRequest<CompletionResponse>(
        'POST',
        '/completions',
        request,
        options
      );
      return response;
    } catch (error) {
      throw this.handleError(error, 'Completions failed');
    }
  }

  /**
   * Get available models
   */
  async getModels(options?: RequestOptions): Promise<ModelsResponse> {
    try {
      const response = await this.makeRequest<ModelsResponse>(
        'GET',
        '/models',
        undefined,
        options
      );
      return response;
    } catch (error) {
      throw this.handleError(error, 'Failed to get models');
    }
  }

  /**
   * Stream chat completions
   */
  async *streamChatCompletions(
    request: ChatCompletionRequest,
    options?: RequestOptions
  ): AsyncGenerator<ChatCompletionResponse, void, unknown> {
    const streamRequest = { ...request, stream: true };
    
    try {
      const response = await this.client.post('/chat/completions', streamRequest, {
        ...options,
        responseType: 'stream'
      });

      // Handle streaming response
      for await (const chunk of this.parseStreamResponse(response.data)) {
        if (chunk) {
          yield chunk;
        }
      }
    } catch (error) {
      throw this.handleError(error, 'Stream chat completions failed');
    }
  }

  /**
   * Stream completions
   */
  async *streamCompletions(
    request: CompletionRequest,
    options?: RequestOptions
  ): AsyncGenerator<CompletionResponse, void, unknown> {
    const streamRequest = { ...request, stream: true };
    
    try {
      const response = await this.client.post('/completions', streamRequest, {
        ...options,
        responseType: 'stream'
      });

      // Handle streaming response
      for await (const chunk of this.parseStreamResponse(response.data)) {
        if (chunk) {
          yield chunk;
        }
      }
    } catch (error) {
      throw this.handleError(error, 'Stream completions failed');
    }
  }

  /**
   * Make HTTP request with retry logic
   */
  private async makeRequest<T>(
    method: string,
    url: string,
    data?: any,
    options?: RequestOptions
  ): Promise<T> {
    const config: AxiosRequestConfig = {
      method: method as any,
      url,
      data,
      ...options
    };

    let lastError: Error | null = null;
    const retries = options?.retries ?? this.config.retries ?? 3;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response: AxiosResponse<T> = await this.client.request(config);
        return response.data;
      } catch (error: any) {
        lastError = error;
        
        if (attempt < retries && this.isRetryableError(error)) {
          const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
          console.log(`⏳ Retry ${attempt + 1}/${retries} in ${delay}ms...`);
          await this.sleep(delay);
          continue;
        }
        
        throw error;
      }
    }

    throw lastError || new Error('Request failed after all retries');
  }

  /**
   * Check if error is retryable
   */
  private isRetryableError(error: any): boolean {
    if (!error.response) return true; // Network error
    
    const status = error.response.status;
    return status >= 500 || status === 429; // Server error or rate limit
  }

  /**
   * Parse streaming response
   */
  private async *parseStreamResponse(stream: any): AsyncGenerator<any, void, unknown> {
    // This is a simplified implementation
    // In a real implementation, you'd parse Server-Sent Events
    yield null;
  }

  /**
   * Handle API errors
   */
  private handleError(error: any, context: string): Error {
    if (error.response?.data) {
      const apiError = error.response.data as RahyanaError;
      return new Error(`${context}: ${apiError.error.message}`);
    }
    
    if (error.code === 'ECONNREFUSED') {
      return new Error(`${context}: Connection refused. Is the server running?`);
    }
    
    if (error.code === 'ETIMEDOUT') {
      return new Error(`${context}: Request timeout`);
    }
    
    return new Error(`${context}: ${error.message}`);
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get client configuration
   */
  getConfig(): ClientConfig {
    return { ...this.config };
  }

  /**
   * Update client configuration
   */
  updateConfig(newConfig: Partial<ClientConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // Update axios instance
    this.client.defaults.baseURL = this.config.baseUrl;
    this.client.defaults.timeout = this.config.timeout;
    this.client.defaults.headers.Authorization = `Bearer ${this.config.apiKey}`;
  }
}

/**
 * Create a new Rahyana client instance
 */
export function createRahyanaClient(config: ClientConfig): RahyanaClient {
  return new RahyanaClient(config);
}

/**
 * Default configuration
 */
export const DEFAULT_CONFIG: Partial<ClientConfig> = {
  baseUrl: 'https://rahyana.ir/api/v1',
  timeout: 30000,
  retries: 3,
  userAgent: 'Rahyana-TypeScript-Client/1.0.0'
};
