/**
 * Rahyana AI API - PDF Processing (TypeScript)
 * 
 * This example demonstrates how to process PDF files using the Rahyana API
 * with both file_data (base64) and file.url formats.
 * Features:
 * - Type-safe PDF processing
 * - Support for base64 and URL PDFs
 * - PDF content extraction and analysis
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx chat-completions/pdf-processing.ts
 * 
 * @file chat-completions/pdf-processing.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig, ChatContent } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

// Sample PDF content (base64 encoded)
const SAMPLE_PDF_BASE64 = 'JVBERi0xLjQKJcfsj6IKNSAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDMgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA0IDAgUgo+PgplbmRvYmoKNCAwIG9iago8PAovTGVuZ3RoIDQ0Cj4+CnN0cmVhbQpCVAovRjEgMTIgVGYKMTAwIDcwMCBUZAooSGVsbG8gV29ybGQpIFRqCkVUCmVuZHN0cmVhbQplbmRvYmoKMyAwIG9iago8PAovVHlwZSAvUGFnZXMKL0tpZHMgWzQgMCBSXQovQ291bnQgMQo+PgplbmRvYmoKMiAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMyAwIFIKPj4KZW5kb2JqCjEgMCBvYmoKPDwKL1R5cGUgL0NhdGFsb2cKL1BhZ2VzIDIgMCBSCj4+CmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMDkgMDAwMDAgbiAKMDAwMDAwMDA1OCAwMDAwMCBuIAowMDAwMDAwMTE1IDAwMDAwIG4gCjAwMDAwMDAyMDQgMDAwMDAgbiAKMDAwMDAwMDI5NyAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9TaXplIDYKL1Jvb3QgMSAwIFIKPj4Kc3RhcnR4cmVmCjM5NQolJUVPRgo=';

/**
 * Processes PDF using file_data format (base64 encoded PDF data)
 * 
 * @param pdfBase64 - Base64 encoded PDF data
 * @param filename - PDF filename
 * @param prompt - Optional custom prompt
 * @returns The API response containing PDF analysis
 * @throws Error if the API request fails or response is invalid
 */
export async function processPdfWithFileData(
  pdfBase64: string = SAMPLE_PDF_BASE64,
  filename: string = 'document.pdf',
  prompt: string = 'محتوای این PDF را خلاصه کنید و نکات کلیدی آن را استخراج کنید.'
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
    const messages: ChatMessage[] = [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: prompt
          },
          {
            type: 'file_url',
            file_url: {
              url: `data:application/pdf;base64,${pdfBase64}`
            }
          } as unknown as ChatContent
        ]
      }
    ];

    const response = await client.chatCompletions({
      model: 'openai/gpt-4o',
      messages,
      stream: false,
      temperature: 0.7,
      max_tokens: 300
    });

    if (!response.choices || !Array.isArray(response.choices) || response.choices.length === 0) {
      throw new Error('Invalid response: Missing or empty choices array');
    }

    const content = response.choices[0]?.message?.content;
    if (typeof content === 'string') {
      console.log('✅ PDF Processing Response:');
      console.log('📝 PDF Summary:', content);
      return content;
    } else {
      throw new Error('Invalid response: Content is not a string');
    }
  } catch (error) {
    console.error('❌ Error processing PDF:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * Processes PDF using file URL format
 * 
 * @param pdfUrl - URL to the PDF file
 * @param prompt - Optional custom prompt
 * @returns The API response containing PDF analysis
 * @throws Error if the API request fails or response is invalid
 */
export async function processPdfWithUrl(
  pdfUrl: string = 'https://example.com/document.pdf',
  prompt: string = 'محتوای این PDF را تحلیل کنید و نکات کلیدی آن را استخراج کنید.'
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
    const messages: ChatMessage[] = [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: prompt
          },
          {
            type: 'file_url',
            file_url: {
              url: pdfUrl
            }
          } as ChatContent
        ]
      }
    ];

    const response = await client.chatCompletions({
      model: 'openai/gpt-4o',
      messages,
      stream: false,
      temperature: 0.7,
      max_tokens: 300
    });

    if (!response.choices || !Array.isArray(response.choices) || response.choices.length === 0) {
      throw new Error('Invalid response: Missing or empty choices array');
    }

    const content = response.choices[0]?.message?.content;
    if (typeof content === 'string') {
      console.log('✅ PDF Processing Response:');
      console.log('📝 PDF Summary:', content);
      return content;
    } else {
      throw new Error('Invalid response: Content is not a string');
    }
  } catch (error) {
    console.error('❌ Error processing PDF:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * Main function to demonstrate PDF processing
 */
async function main(): Promise<void> {
  console.log('🚀 Starting PDF Processing Example (TypeScript)');
  console.log('='.repeat(60));

  try {
    console.log('\n📝 Example 1: Processing PDF with file_data (base64)');
    await processPdfWithFileData();

    console.log('\n📝 Example 2: Processing PDF with URL');
    await processPdfWithUrl();

    console.log('\n✅ All PDF processing examples completed!');
  } catch (error) {
    console.error('❌ Examples failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module || process.argv[1]?.endsWith('pdf-processing.ts') || process.argv[1]?.endsWith('pdf-processing.js')) {
  main();
}

