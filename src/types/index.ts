/**
 * Common type definitions for API clients
 */

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool' | 'developer' | 'function';
  content?: any;
  name?: string;
  tool_calls?: any[];
  tool_call_id?: string;
}

export interface ChatOptions {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  tools?: any[];
  toolChoice?: 'auto' | 'none' | { type: 'function'; function: { name: string } };
  response_format?: { type: 'json_object' | 'text' };
}

export interface ChatResult {
  message: {
    role: 'assistant';
    content: string | null;
  };
  finishReason: string;
  toolCalls?: any[];
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface TTSClient {
  textToSpeechUrl(text: string): Promise<string>;
  getVoiceId(): string;
  getModelId(): string;
}

export interface StreamingTTSClient {
  generateAudio(text: string): AsyncGenerator<string, void, unknown>;
  getVoiceId(): string;
  getModelId(): string;
}

export interface STTClient {
  transcribe(audioBuffer: Buffer, language?: string): Promise<string>;
}
