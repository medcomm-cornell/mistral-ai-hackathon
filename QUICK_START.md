# Quick Start Guide

## Installation

```bash
cd team-63-backend
npm install
```

## Setup Environment

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Fill in your API keys in `.env`:
```env
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
MISTRAL_API_KEY=your_mistral_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

## Basic Usage Examples

### ElevenLabs TTS (Text-to-Speech)

```typescript
import { createElevenLabsClient } from './src/clients/elevenlabs-client';

// Create client
const tts = createElevenLabsClient();

// Generate speech
const audioUrl = await tts.textToSpeechUrl('Hello, this is a test!');
console.log('Audio URL:', audioUrl);
```

### ElevenLabs Streaming TTS

```typescript
import { createElevenLabsStreaming } from './src/clients/elevenlabs-streaming';

const streaming = createElevenLabsStreaming();

// Stream audio chunks
for await (const audioChunk of streaming.generateAudio('Hello world')) {
  // audioChunk is base64 encoded audio
  // Send to WebSocket, save to file, etc.
  console.log('Received audio chunk:', audioChunk.length, 'bytes');
}
```

### Mistral AI Chat

```typescript
import { createMistralClient } from './src/clients/mistral-client';

const mistral = createMistralClient();

const response = await mistral.chat({
  messages: [
    { role: 'user', content: 'What is the capital of France?' }
  ],
  temperature: 0.7,
  maxTokens: 2000
});

console.log('Response:', response.message.content);
console.log('Tokens used:', response.usage?.totalTokens);
```

### OpenAI Chat

```typescript
import { createOpenAIClient } from './src/clients/openai-client';

const openai = createOpenAIClient();

const response = await openai.chat({
  messages: [
    { role: 'system', content: 'You are a helpful assistant.' },
    { role: 'user', content: 'Explain quantum computing simply.' }
  ],
  temperature: 0.7,
  maxTokens: 500
});

console.log('Response:', response.message.content);
```

### Whisper Speech-to-Text

```typescript
import { createWhisperClient } from './src/clients/whisper-client';
import fs from 'fs';

const whisper = createWhisperClient();

// Load audio file
const audioBuffer = fs.readFileSync('audio.mp3');

// Transcribe
const transcription = await whisper.transcribe(audioBuffer, 'en');
console.log('Transcription:', transcription);
```

### Complete Voice Conversation Session

```typescript
import WebSocket from 'ws';
import { ElevenLabsSession } from './src/clients/elevenlabs-session';

// Create WebSocket connection
const ws = new WebSocket('ws://localhost:3000');

// Create session
const session = new ElevenLabsSession({
  sessionId: 'session-123',
  ws: ws,
  systemPrompt: 'You are a helpful medical assistant.',
  language: 'en',
  tools: []
});

// Handle incoming audio (base64)
await session.handleAudio(base64AudioData);

// Process audio (transcribe -> chat -> TTS)
await session.processAudio();

// Or handle text directly
await session.handleText('Hello, how are you?');

// Cleanup
session.cleanup();
```

## Building the Project

```bash
npm run build
```

This will compile TypeScript to JavaScript in the `dist/` directory.

## Running in Development

```bash
npm run dev
```

## Testing Configuration

```bash
# Validate environment variables
node -e "require('./src/config').validateConfig()"
```

## Integration with Existing Projects

You can import this package in other projects:

```typescript
// Import specific clients
import {
  createElevenLabsClient,
  createMistralClient,
  createOpenAIClient
} from 'team-63-backend';

// Or import all
import * as Backend from 'team-63-backend';
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ELEVENLABS_API_KEY` | Yes | - | ElevenLabs API key |
| `ELEVENLABS_VOICE_ID` | No | `JBFqnCBsd6RMkjVDRZzb` | Voice ID for TTS |
| `ELEVENLABS_MODEL_ID` | No | `eleven_multilingual_v2` | Model ID for TTS |
| `MISTRAL_API_KEY` | Yes | - | Mistral AI API key |
| `MISTRAL_MODEL` | No | `mistral-large-latest` | Mistral model to use |
| `OPENAI_API_KEY` | Yes | - | OpenAI API key |
| `OPENAI_MODEL` | No | `gpt-5.2` | OpenAI model to use |
| `BLOB_READ_WRITE_TOKEN` | No | - | Vercel Blob storage token |
| `DEBUG` | No | - | Enable debug logging |

## Tips

- Use Vercel Blob storage in production by setting `BLOB_READ_WRITE_TOKEN`
- Without Blob storage, audio URLs will be data URIs (not recommended for large files)
- ElevenLabs supports up to 5000 characters per request
- Whisper accepts various audio formats (mp3, wav, webm, etc.)
- For streaming, use ElevenLabs Streaming for better real-time performance
