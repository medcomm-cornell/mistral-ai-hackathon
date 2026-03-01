/**
 * OpenAI Whisper Client for Audio Transcription
 */

import OpenAI from 'openai';
import { createLogger } from '../utils/logger';
import { STTClient } from '../types';

const logger = createLogger('whisper-client');

export class WhisperClient implements STTClient {
  private openai: OpenAI;

  constructor(apiKey: string) {
    this.openai = new OpenAI({ apiKey });
    logger.info('Whisper client initialized');
  }

  /**
   * Transcribe audio buffer to text
   * @param audioBuffer Audio data as Buffer (supports various formats)
   * @param language Optional language code (e.g., 'en', 'es')
   */
  async transcribe(audioBuffer: Buffer, language?: string): Promise<string> {
    try {
      const startTime = Date.now();

      // Create a File-like object from the buffer
      const file = new File([audioBuffer], 'audio.webm', { type: 'audio/webm' });

      const response = await this.openai.audio.transcriptions.create({
        file,
        model: 'whisper-1',
        language,
        response_format: 'text',
      });

      const transcription = response as string;
      const duration = Date.now() - startTime;

      logger.info('Audio transcribed', {
        textLength: transcription.length,
        durationMs: duration,
        language,
      });

      return transcription.trim();
    } catch (error) {
      logger.error('Error transcribing audio', error);
      throw error;
    }
  }
}

/**
 * Create Whisper client from environment variables
 */
export function createWhisperClient(): WhisperClient {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('Missing OPENAI_API_KEY environment variable');
  }
  return new WhisperClient(apiKey);
}
