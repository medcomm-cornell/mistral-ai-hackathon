/**
 * ElevenLabs Text-to-Speech client for high-quality voice synthesis
 * Uses Vercel Blob for persistent storage in production
 */

import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { createLogger } from '../utils/logger';
import { put } from '@vercel/blob';
import { TTSClient } from '../types';

const logger = createLogger('elevenlabs-client');

export class ElevenLabsTTSClient implements TTSClient {
  private client: ElevenLabsClient;
  private voiceId: string;
  private modelId: string;
  private useBlob: boolean;

  constructor(
    apiKey: string,
    voiceId: string = 'JBFqnCBsd6RMkjVDRZzb', // Default voice (George)
    modelId: string = 'eleven_multilingual_v2'
  ) {
    this.client = new ElevenLabsClient({ apiKey });
    this.voiceId = voiceId;
    this.modelId = modelId;

    // Use Vercel Blob in production, or if BLOB_READ_WRITE_TOKEN is available
    this.useBlob = !!process.env.BLOB_READ_WRITE_TOKEN || !!process.env.VERCEL;

    logger.info('✨ ElevenLabs TTS Client initialized', {
      voiceId,
      modelId,
      storage: this.useBlob ? 'Vercel Blob' : 'In-Memory',
      hasApiKey: !!apiKey,
    });
  }

  /**
   * Generate speech audio from text using ElevenLabs TTS
   * Returns a public URL to the audio
   */
  async textToSpeechUrl(text: string): Promise<string> {
    try {
      const sanitizedText = text.substring(0, 5000); // ElevenLabs supports up to 5000 chars
      const filename = `elevenlabs-${Date.now()}-${Math.random().toString(36).substring(7)}.mp3`;

      logger.info('🎤 Generating ElevenLabs TTS audio', {
        textLength: sanitizedText.length,
        textPreview: sanitizedText.substring(0, 100) + '...',
        voiceId: this.voiceId,
        modelId: this.modelId,
        filename,
      });

      const startTime = Date.now();

      // Generate audio using ElevenLabs
      const audio = await this.client.textToSpeech.convert(this.voiceId, {
        text: sanitizedText,
        modelId: this.modelId,
        outputFormat: 'mp3_44100_128',
      });

      // Convert ReadableStream to Buffer
      const chunks: Uint8Array[] = [];
      for await (const chunk of audio) {
        chunks.push(chunk);
      }
      const buffer = Buffer.concat(chunks);

      const generationTime = Date.now() - startTime;

      logger.info('✅ ElevenLabs TTS generation complete', {
        audioSize: buffer.length,
        generationTimeMs: generationTime,
      });

      // Upload to Vercel Blob if available
      if (this.useBlob) {
        logger.info('⬆️  Uploading to Vercel Blob...');

        const blob = await put(filename, buffer, {
          access: 'public',
          contentType: 'audio/mpeg',
        });

        logger.info('✅ Uploaded to Vercel Blob', {
          url: blob.url,
          size: buffer.length,
        });

        return blob.url;
      } else {
        // Fallback: Return as data URI for local testing
        logger.warn('⚠️  Using data URI fallback (not recommended for production)');
        const base64 = buffer.toString('base64');
        return `data:audio/mpeg;base64,${base64}`;
      }
    } catch (error) {
      logger.error('❌ Error generating ElevenLabs TTS audio', error);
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
 * Create ElevenLabs client from environment variables
 */
export function createElevenLabsClient(): ElevenLabsTTSClient {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY environment variable');
  }

  // Optional: Allow customizing voice and model via env vars
  const voiceId = process.env.ELEVENLABS_VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb';
  const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';

  return new ElevenLabsTTSClient(apiKey, voiceId, modelId);
}
