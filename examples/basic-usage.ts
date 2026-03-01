/**
 * Basic usage examples for all API clients
 *
 * To run:
 * 1. Set up .env with your API keys
 * 2. npm install
 * 3. npx ts-node examples/basic-usage.ts
 */

import { config } from 'dotenv';
config(); // Load .env file

import {
  createElevenLabsClient,
  createElevenLabsStreaming,
  createMistralClient,
  createOpenAIClient,
  createWhisperClient,
} from '../src';

async function main() {
  console.log('=== Team 63 Backend - API Clients Examples ===\n');

  // 1. Mistral AI Chat Example
  console.log('1. Testing Mistral AI Chat...');
  try {
    const mistral = createMistralClient();
    const mistralResponse = await mistral.chat({
      messages: [
        { role: 'user', content: 'What is the capital of France? Answer in one word.' }
      ],
      temperature: 0.7,
      maxTokens: 50
    });
    console.log('   ✓ Mistral Response:', mistralResponse.message.content);
    console.log('   ✓ Tokens used:', mistralResponse.usage?.totalTokens, '\n');
  } catch (error) {
    console.error('   ✗ Mistral Error:', error, '\n');
  }

  // 2. OpenAI Chat Example
  console.log('2. Testing OpenAI Chat...');
  try {
    const openai = createOpenAIClient();
    const openaiResponse = await openai.chat({
      messages: [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: 'Say "Hello from OpenAI!" in a creative way.' }
      ],
      temperature: 0.9,
      maxTokens: 100
    });
    console.log('   ✓ OpenAI Response:', openaiResponse.message.content);
    console.log('   ✓ Tokens used:', openaiResponse.usage?.totalTokens, '\n');
  } catch (error) {
    console.error('   ✗ OpenAI Error:', error, '\n');
  }

  // 3. ElevenLabs TTS Example
  console.log('3. Testing ElevenLabs TTS...');
  try {
    const tts = createElevenLabsClient();
    const audioUrl = await tts.textToSpeechUrl('Hello, this is a test from ElevenLabs!');
    console.log('   ✓ Audio generated successfully');
    console.log('   ✓ Audio URL length:', audioUrl.length);
    console.log('   ✓ Storage type:', audioUrl.startsWith('data:') ? 'Data URI' : 'Vercel Blob', '\n');
  } catch (error) {
    console.error('   ✗ ElevenLabs Error:', error, '\n');
  }

  // 4. ElevenLabs Streaming Example
  console.log('4. Testing ElevenLabs Streaming...');
  try {
    const streaming = createElevenLabsStreaming();
    let chunkCount = 0;
    let totalBytes = 0;

    for await (const audioChunk of streaming.generateAudio('Testing streaming audio.')) {
      chunkCount++;
      totalBytes += audioChunk.length;
    }

    console.log('   ✓ Streaming completed');
    console.log('   ✓ Chunks received:', chunkCount);
    console.log('   ✓ Total bytes (base64):', totalBytes, '\n');
  } catch (error) {
    console.error('   ✗ Streaming Error:', error, '\n');
  }

  // 5. Whisper STT Example (requires audio file)
  console.log('5. Whisper STT (skipped - requires audio file)');
  console.log('   To test Whisper, provide an audio buffer:\n');
  console.log('   const whisper = createWhisperClient();');
  console.log('   const transcription = await whisper.transcribe(audioBuffer, "en");\n');

  console.log('=== All tests completed ===');
}

main().catch(console.error);
