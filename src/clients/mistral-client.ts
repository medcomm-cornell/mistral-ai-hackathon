/**
 * Mistral AI Client
 * Provides chat completion using Mistral models
 */

import Mistral from '@mistralai/mistralai';
import { createLogger } from '../utils/logger';
import { ChatOptions, ChatResult } from '../types';

const logger = createLogger('mistral-client');

export class MistralClient {
  private client: Mistral;
  public model: string;

  constructor(apiKey: string, model?: string) {
    this.client = new Mistral({ apiKey });
    this.model = model || process.env.MISTRAL_MODEL || 'mistral-large-latest';

    logger.info('Mistral Client initialized', {
      model: this.model,
      source: process.env.MISTRAL_MODEL ? 'env' : model ? 'constructor' : 'default',
    });
  }

  /**
   * Send a chat completion request to Mistral
   */
  async chat(options: ChatOptions): Promise<ChatResult> {
    const {
      messages,
      temperature = 0.7,
      maxTokens = 2000,
      tools,
      toolChoice,
    } = options;

    const requestId = `mistral-chat-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    logger.info('Mistral chat request starting', {
      requestId,
      model: this.model,
      messageCount: messages.length,
      maxTokens,
      temperature,
    });

    const startTime = Date.now();

    try {
      const response = await this.client.chat.complete({
        model: this.model,
        messages: messages as any,
        temperature,
        maxTokens,
        tools: tools as any,
        toolChoice: toolChoice as any,
      });

      const duration = Date.now() - startTime;

      const choice = response.choices?.[0];
      if (!choice) {
        throw new Error('No response choices returned from Mistral');
      }

      const result: ChatResult = {
        message: {
          role: 'assistant',
          content: choice.message?.content || null,
        },
        finishReason: choice.finishReason || 'unknown',
        toolCalls: choice.message?.toolCalls,
        usage: response.usage ? {
          promptTokens: response.usage.promptTokens || 0,
          completionTokens: response.usage.completionTokens || 0,
          totalTokens: response.usage.totalTokens || 0,
        } : undefined,
      };

      logger.info('Mistral chat request completed', {
        requestId,
        durationMs: duration,
        finishReason: result.finishReason,
        hasToolCalls: !!result.toolCalls?.length,
        usage: result.usage,
      });

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      logger.error('Mistral chat request failed', error, {
        requestId,
        durationMs: duration,
        model: this.model,
      });
      throw error;
    }
  }
}

/**
 * Create Mistral client from environment variables
 */
export function createMistralClient(model?: string): MistralClient {
  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) {
    throw new Error('Missing MISTRAL_API_KEY environment variable');
  }
  return new MistralClient(apiKey, model);
}
