/**
 * Main entry point - exports all API clients
 */

// ElevenLabs clients
export {
  ElevenLabsTTSClient,
  createElevenLabsClient,
} from './clients/elevenlabs-client';

export {
  ElevenLabsStreaming,
  ElevenLabsStreamingConfig,
  createElevenLabsStreaming,
} from './clients/elevenlabs-streaming';

export {
  ElevenLabsSession,
  ElevenLabsSessionConfig,
} from './clients/elevenlabs-session';

// Mistral client
export {
  MistralClient,
  createMistralClient,
} from './clients/mistral-client';

// OpenAI clients
export {
  OpenAIClient,
  createOpenAIClient,
} from './clients/openai-client';

export {
  WhisperClient,
  createWhisperClient,
} from './clients/whisper-client';

// Types
export {
  ChatMessage,
  ChatOptions,
  ChatResult,
  TTSClient,
  StreamingTTSClient,
  STTClient,
} from './types';

// Utilities
export {
  createLogger,
  Logger,
} from './utils/logger';

// Configuration
export {
  APIConfig,
  loadConfig,
  validateConfig,
} from './config';
