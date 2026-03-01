/**
 * Configuration management for API clients
 */

export interface APIConfig {
  elevenlabs: {
    apiKey: string;
    voiceId: string;
    modelId: string;
  };
  mistral: {
    apiKey: string;
    model: string;
  };
  openai: {
    apiKey: string;
    model: string;
  };
  vercel?: {
    blobToken?: string;
  };
}

/**
 * Load configuration from environment variables
 */
export function loadConfig(): APIConfig {
  // Required variables
  const elevenlabsKey = process.env.ELEVENLABS_API_KEY;
  const mistralKey = process.env.MISTRAL_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!elevenlabsKey) {
    throw new Error('Missing required environment variable: ELEVENLABS_API_KEY');
  }
  if (!mistralKey) {
    throw new Error('Missing required environment variable: MISTRAL_API_KEY');
  }
  if (!openaiKey) {
    throw new Error('Missing required environment variable: OPENAI_API_KEY');
  }

  return {
    elevenlabs: {
      apiKey: elevenlabsKey,
      voiceId: process.env.ELEVENLABS_VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb',
      modelId: process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2',
    },
    mistral: {
      apiKey: mistralKey,
      model: process.env.MISTRAL_MODEL || 'mistral-large-latest',
    },
    openai: {
      apiKey: openaiKey,
      model: process.env.OPENAI_MODEL || 'gpt-5.2',
    },
    vercel: {
      blobToken: process.env.BLOB_READ_WRITE_TOKEN,
    },
  };
}

/**
 * Validate that all required environment variables are present
 */
export function validateConfig(): boolean {
  try {
    loadConfig();
    return true;
  } catch (error) {
    console.error('Configuration validation failed:', error);
    return false;
  }
}
