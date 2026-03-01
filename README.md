# Team 63 Backend - API Clients

This is a standalone backend package that contains extracted API clients for ElevenLabs, Mistral, and OpenAI services. It can be used as a separate backend service or integrated into other projects.

## Overview

This package provides clean, type-safe interfaces to:
- **ElevenLabs**: Text-to-Speech (TTS) with persistent storage and streaming capabilities
- **Mistral AI**: Chat completions and AI conversation management
- **OpenAI**: GPT chat completions and Whisper audio transcription

## Features

- ✨ Type-safe TypeScript clients
- 🎤 ElevenLabs TTS with Vercel Blob storage support
- 🔊 Streaming audio for real-time applications
- 🤖 Mistral AI chat completions
- 💬 OpenAI GPT chat with function calling
- 🎧 OpenAI Whisper audio transcription
- 📞 WebSocket session management for voice conversations

## Installation

```bash
npm install
```

## Configuration

Copy `.env.example` to `.env` and configure your API keys:

```bash
cp .env.example .env
```

## API Clients

### ElevenLabs TTS Client

Generate speech from text and store it in Vercel Blob or as data URIs.

```typescript
import { ElevenLabsTTSClient, createElevenLabsClient } from './src/clients/elevenlabs-client';

const client = createElevenLabsClient();
const audioUrl = await client.textToSpeechUrl('Hello, world!');
```

### ElevenLabs Streaming Client

Stream audio chunks for real-time TTS.

```typescript
import { ElevenLabsStreaming, createElevenLabsStreaming } from './src/clients/elevenlabs-streaming';

const client = createElevenLabsStreaming();
for await (const audioChunk of client.generateAudio('Hello, world!')) {
  // audioChunk is base64 encoded audio
  console.log(audioChunk);
}
```

### Mistral AI Client

Chat completions with tool calling support.

```typescript
import { MistralClient, createMistralClient } from './src/clients/mistral-client';

const client = createMistralClient();
const response = await client.chat({
  messages: [
    { role: 'user', content: 'What is the capital of France?' }
  ],
  temperature: 0.7,
  maxTokens: 2000
});
```

### OpenAI Client

GPT chat completions with function calling.

```typescript
import { OpenAIClient, createOpenAIClient } from './src/clients/openai-client';

const client = createOpenAIClient();
const response = await client.chat({
  messages: [
    { role: 'user', content: 'Explain quantum computing in simple terms.' }
  ],
  temperature: 0.7,
  maxTokens: 2000
});
```

### Whisper Client

Audio transcription using OpenAI Whisper.

```typescript
import { WhisperClient, createWhisperClient } from './src/clients/whisper-client';

const client = createWhisperClient();
const transcription = await client.transcribe(audioBuffer, 'en');
```

### ElevenLabs Session Handler

WebSocket session handler that combines Whisper STT + OpenAI Chat + ElevenLabs TTS for voice conversations.

```typescript
import { ElevenLabsSession } from './src/clients/elevenlabs-session';

const session = new ElevenLabsSession({
  sessionId: 'unique-session-id',
  ws: websocketConnection,
  systemPrompt: 'You are a helpful assistant.',
  language: 'en',
  tools: []
});

// Handle incoming audio
await session.handleAudio(base64AudioData);
await session.processAudio();
```

## Project Structure

```
team-63-backend/
├── src/
│   ├── clients/           # API client implementations
│   │   ├── elevenlabs-client.ts
│   │   ├── elevenlabs-streaming.ts
│   │   ├── elevenlabs-session.ts
│   │   ├── mistral-client.ts
│   │   ├── openai-client.ts
│   │   └── whisper-client.ts
│   ├── types/             # TypeScript type definitions
│   ├── config/            # Configuration management
│   ├── utils/             # Utility functions
│   └── index.ts           # Main exports
├── tests/                 # Test files
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Building

```bash
npm run build
```

## Testing

```bash
npm test
```

## License

MIT
