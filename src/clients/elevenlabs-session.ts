/**
 * ElevenLabs Playground Session Handler
 * Uses OpenAI Whisper + Chat + ElevenLabs TTS
 */

import WebSocket from 'ws';
import { createLogger } from '../utils/logger';
import { createWhisperClient, WhisperClient } from './whisper-client';
import { createElevenLabsStreaming, ElevenLabsStreaming } from './elevenlabs-streaming';
import { createOpenAIClient, OpenAIClient } from './openai-client';

const logger = createLogger('elevenlabs-session');

export interface ElevenLabsSessionConfig {
  sessionId: string;
  ws: WebSocket;
  systemPrompt: string;
  language: 'en' | 'es';
  tools: any[];
}

export class ElevenLabsSession {
  private sessionId: string;
  private ws: WebSocket;
  private whisperClient: WhisperClient;
  private elevenLabsClient: ElevenLabsStreaming;
  private openaiClient: OpenAIClient;
  private systemPrompt: string;
  private language: 'en' | 'es';
  private conversationHistory: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];
  private tools: any[];
  private isProcessing: boolean = false;
  private audioQueue: Buffer[] = [];

  constructor(config: ElevenLabsSessionConfig) {
    this.sessionId = config.sessionId;
    this.ws = config.ws;
    this.systemPrompt = config.systemPrompt;
    this.language = config.language;
    this.tools = config.tools;

    // Initialize clients
    this.whisperClient = createWhisperClient();
    this.elevenLabsClient = createElevenLabsStreaming();
    this.openaiClient = createOpenAIClient();

    // Add system prompt to conversation history
    this.conversationHistory.push({
      role: 'system',
      content: this.systemPrompt,
    });

    logger.info('ElevenLabs session initialized', {
      sessionId: this.sessionId,
      language: this.language,
    });
  }

  /**
   * Handle incoming audio chunk
   */
  async handleAudio(base64Audio: string): Promise<void> {
    try {
      // Convert base64 to buffer and queue it
      const audioBuffer = Buffer.from(base64Audio, 'base64');
      this.audioQueue.push(audioBuffer);

      logger.debug('Audio chunk queued', {
        sessionId: this.sessionId,
        chunkSize: audioBuffer.length,
        queueLength: this.audioQueue.length,
      });
    } catch (error) {
      logger.error('Error handling audio', error, { sessionId: this.sessionId });
    }
  }

  /**
   * Process queued audio and generate response
   */
  async processAudio(): Promise<void> {
    if (this.isProcessing || this.audioQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    try {
      // Combine all queued audio chunks
      const combinedAudio = Buffer.concat(this.audioQueue);
      this.audioQueue = [];

      logger.info('Processing audio', {
        sessionId: this.sessionId,
        audioSize: combinedAudio.length,
      });

      // Transcribe audio using Whisper
      const transcription = await this.whisperClient.transcribe(combinedAudio, this.language);

      if (!transcription || transcription.trim().length === 0) {
        logger.warn('Empty transcription, skipping', { sessionId: this.sessionId });
        this.isProcessing = false;
        return;
      }

      logger.info('Audio transcribed', {
        sessionId: this.sessionId,
        text: transcription,
      });

      // Send transcription to client
      this.sendMessage('transcript', transcription);

      // Add user message to history
      this.conversationHistory.push({
        role: 'user',
        content: transcription,
      });

      // Get AI response using OpenAI Chat
      const response = await this.openaiClient.chat({
        messages: this.conversationHistory,
        temperature: 0.8,
        maxTokens: 500,
        tools: this.tools,
        toolChoice: 'auto',
      });

      const responseText =
        typeof response.message.content === 'string'
          ? response.message.content
          : 'I understand.';

      logger.info('AI response generated', {
        sessionId: this.sessionId,
        textLength: responseText.length,
      });

      // Add assistant response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: responseText,
      });

      // Send text response to client
      this.sendMessage('text', responseText);

      // Generate and stream audio using ElevenLabs
      logger.info('Generating ElevenLabs audio', { sessionId: this.sessionId });

      for await (const audioChunk of this.elevenLabsClient.generateAudio(responseText)) {
        // Send audio chunk to client
        this.sendMessage('audio', audioChunk);
      }

      logger.info('Audio streaming complete', { sessionId: this.sessionId });
    } catch (error) {
      logger.error('Error processing audio', error, { sessionId: this.sessionId });
      this.sendMessage('error', 'Failed to process audio');
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Handle text message
   */
  async handleText(text: string): Promise<void> {
    if (this.isProcessing) {
      logger.warn('Already processing, ignoring text', { sessionId: this.sessionId });
      return;
    }

    this.isProcessing = true;

    try {
      logger.info('Processing text message', {
        sessionId: this.sessionId,
        text,
      });

      // Add user message to history
      this.conversationHistory.push({
        role: 'user',
        content: text,
      });

      // Get AI response
      const response = await this.openaiClient.chat({
        messages: this.conversationHistory,
        temperature: 0.8,
        maxTokens: 500,
        tools: this.tools,
        toolChoice: 'auto',
      });

      const responseText =
        typeof response.message.content === 'string'
          ? response.message.content
          : 'I understand.';

      // Add assistant response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: responseText,
      });

      // Send text response
      this.sendMessage('text', responseText);

      // Generate and stream audio using ElevenLabs
      for await (const audioChunk of this.elevenLabsClient.generateAudio(responseText)) {
        this.sendMessage('audio', audioChunk);
      }
    } catch (error) {
      logger.error('Error processing text', error, { sessionId: this.sessionId });
      this.sendMessage('error', 'Failed to process text');
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Get conversation history (for transcript saving)
   */
  getConversationHistory(): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
    return this.conversationHistory;
  }

  /**
   * Send message to client
   */
  private sendMessage(type: string, data: string): void {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, data }));
    }
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    logger.info('Cleaning up ElevenLabs session', { sessionId: this.sessionId });
    this.audioQueue = [];
    this.conversationHistory = [];
  }
}
