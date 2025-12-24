/**
 * Rahyana AI API - Audio Processing (TypeScript)
 * 
 * This example demonstrates how to process audio files using the Rahyana API
 * with both input_audio (base64) and audio_url formats.
 * Features:
 * - Type-safe audio processing
 * - Support for base64 and URL audio
 * - Audio transcription
 * - Audio analysis
 * 
 * Usage:
 *   Set your API key: export RAHYANA_API_KEY="your_api_key_here"
 *   Run: tsx chat-completions/audio-processing.ts
 * 
 * @file chat-completions/audio-processing.ts
 */

import { createRahyanaClient, DEFAULT_CONFIG } from '../lib/rahyana-client.js';
import type { ChatMessage, ClientConfig, ChatContent } from '../types/rahyana-api.js';

// Configuration - supports environment variable or placeholder
const API_KEY = process.env.RAHYANA_API_KEY || 'YOUR_API_KEY_HERE'; // Replace with your API key or use RAHYANA_API_KEY env var
const BASE_URL = process.env.RAHYANA_BASE_URL || 'https://rahyana.ir/api/v1';

// Sample WAV file base64 (1 second of silence)
const SAMPLE_AUDIO_BASE64 = 'UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

/**
 * Processes audio using input_audio format (base64 encoded audio data)
 * 
 * @param audioBase64 - Base64 encoded audio data
 * @param format - Audio format (wav, mp3, etc.)
 * @param prompt - Optional custom prompt
 * @returns The API response containing transcription
 * @throws Error if the API request fails or response is invalid
 */
export async function processAudioWithInputAudio(
  audioBase64: string = SAMPLE_AUDIO_BASE64,
  format: string = 'wav',
  prompt: string = 'این فایل صوتی را رونویسی کنید و محتوای آن را توضیح دهید.'
): Promise<string> {
  // Validate API key
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key. Set RAHYANA_API_KEY environment variable or update API_KEY constant.');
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
            type: 'input_audio',
            input_audio: {
              data: audioBase64,
              format: format
            }
          } as unknown as ChatContent
        ]
      }
    ];

    const response = await client.chatCompletions({
      model: 'google/gemini-2.0-flash-001',
      messages,
      stream: false,
      temperature: 0.7,
      max_tokens: 200
    });

    // Validate response
    if (!response.choices || !Array.isArray(response.choices) || response.choices.length === 0) {
      throw new Error('Invalid response: Missing or empty choices array');
    }

    const content = response.choices[0]?.message?.content;
    if (typeof content === 'string') {
      console.log('✅ Audio Processing Response:');
      console.log('📝 Transcription Result:', content);
      return content;
    } else {
      throw new Error('Invalid response: Content is not a string');
    }
  } catch (error) {
    console.error('❌ Error processing audio:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * Processes audio using audio_url format (URL to audio file)
 * 
 * @param audioUrl - URL to the audio file
 * @param prompt - Optional custom prompt
 * @returns The API response containing transcription
 * @throws Error if the API request fails or response is invalid
 */
export async function processAudioWithUrl(
  audioUrl: string = 'https://example.com/audio.wav',
  prompt: string = 'این فایل صوتی را تحلیل کنید و محتوای آن را توضیح دهید.'
): Promise<string> {
  // Validate API key
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('⚠️  Warning: Using placeholder API key. Set RAHYANA_API_KEY environment variable or update API_KEY constant.');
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
            type: 'audio_url',
            audio_url: {
              url: audioUrl
            }
          } as unknown as ChatContent
        ]
      }
    ];

    const response = await client.chatCompletions({
      model: 'google/gemini-2.0-flash-001',
      messages,
      stream: false,
      temperature: 0.7,
      max_tokens: 200
    });

    // Validate response
    if (!response.choices || !Array.isArray(response.choices) || response.choices.length === 0) {
      throw new Error('Invalid response: Missing or empty choices array');
    }

    const content = response.choices[0]?.message?.content;
    if (typeof content === 'string') {
      console.log('✅ Audio Processing Response:');
      console.log('📝 Transcription Result:', content);
      return content;
    } else {
      throw new Error('Invalid response: Content is not a string');
    }
  } catch (error) {
    console.error('❌ Error processing audio:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * Main function to demonstrate audio processing
 */
async function main(): Promise<void> {
  console.log('🚀 Starting Audio Processing Example (TypeScript)');
  console.log('='.repeat(60));

  try {
    console.log('\n📝 Example 1: Processing audio with input_audio (base64)');
    await processAudioWithInputAudio();

    console.log('\n📝 Example 2: Processing audio with audio_url');
    await processAudioWithUrl();

    console.log('\n✅ All audio processing examples completed!');
  } catch (error) {
    console.error('❌ Examples failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

// Run the example if this file is executed directly
if (require.main === module || process.argv[1]?.endsWith('audio-processing.ts') || process.argv[1]?.endsWith('audio-processing.js')) {
  main();
}

