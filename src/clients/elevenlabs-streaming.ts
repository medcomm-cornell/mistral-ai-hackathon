/**
 * ElevenLabs Streaming TTS for WebSocket
 * Provides streaming text-to-speech for web clients
 */

import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { createLogger } from '../utils/logger';
import { StreamingTTSClient } from '../types';

const logger = createLogger('elevenlabs-streaming');

export interface ElevenLabsStreamingConfig {
  apiKey: string;
  voiceId?: string;
  modelId?: string;
}

export class ElevenLabsStreaming implements StreamingTTSClient {
  private client: ElevenLabsClient;
  private voiceId: string;
  private modelId: string;

  constructor(config: ElevenLabsStreamingConfig) {
    this.client = new ElevenLabsClient({ apiKey: config.apiKey });
    this.voiceId = config.voiceId || process.env.ELEVENLABS_VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb';
    this.modelId = config.modelId || process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';

    logger.info('ElevenLabs Streaming initialized', {
      voiceId: this.voiceId,
      modelId: this.modelId,
    });
  }

  /**
   * Convert text to speech and return audio chunks as base64
   */
  async *generateAudio(text: string): AsyncGenerator<string, void, unknown> {
    try {
      logger.info('Generating streaming audio', {
        textLength: text.length,
        textPreview: text.substring(0, 100),
      });

      const audio = await this.client.textToSpeech.convert(this.voiceId, {
        text,
        modelId: this.modelId,
        outputFormat: 'mp3_44100_128',
      });

      // Stream audio chunks as base64
      for await (const chunk of audio) {
        const base64 = Buffer.from(chunk).toString('base64');
        yield base64;
      }

      logger.info('Audio generation complete');
    } catch (error) {
      logger.error('Error generating audio', error);
      throw error;
    }
  }

  /**
   * Get current voice ID
   */
  getVoiceId(): string {
    return this.voiceId;
  }

  /**
   * Get current model ID
   */
  getModelId(): string {
    return this.modelId;
  }
}

/**
 * Create ElevenLabs streaming client from environment variables
 */
export function createElevenLabsStreaming(): ElevenLabsStreaming {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY environment variable');
  }

  return new ElevenLabsStreaming({ apiKey });
}
