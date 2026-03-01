/**
 * OpenAI Client
 * Provides chat completion using OpenAI GPT models
 */

import OpenAI from 'openai';
import { createLogger } from '../utils/logger';
import { ChatOptions, ChatResult } from '../types';

const logger = createLogger('openai-client');

export class OpenAIClient {
  private client: OpenAI;
  public model: string;

  constructor(apiKey: string, model?: string) {
    this.client = new OpenAI({ apiKey });
    this.model = model || process.env.OPENAI_MODEL || 'gpt-5.2';

    logger.info('OpenAI Client initialized', {
      model: this.model,
      source: process.env.OPENAI_MODEL ? 'env' : model ? 'constructor' : 'default',
    });
  }

  /**
   * Send a chat completion request to OpenAI
   */
  async chat(options: ChatOptions): Promise<ChatResult> {
    const {
      messages,
      temperature = 0.7,
      maxTokens = 2000,
      tools,
      toolChoice,
      response_format,
    } = options;

    // Generate a request ID for correlation in logs
    const requestId = `chat-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    logger.info('OpenAI chat request starting', {
      requestId,
      model: this.model,
      messageCount: messages.length,
      maxTokens,
      temperature,
    });

    const startTime = Date.now();

    try {
      // GPT-5 only supports temperature of 1 (default)
      const shouldIncludeTemperature = !this.model.includes('gpt-5');

      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: messages as any,
        ...(shouldIncludeTemperature && { temperature }),
        max_completion_tokens: maxTokens,
        tools: tools as any,
        tool_choice: toolChoice as any,
        response_format,
      });

      const durationMs = Date.now() - startTime;
      const choice = response.choices[0];
      const message = choice.message;

      const result: ChatResult = {
        message: {
          role: 'assistant',
          content: message.content,
        },
        finishReason: choice.finish_reason,
        usage: response.usage
          ? {
              promptTokens: response.usage.prompt_tokens,
              completionTokens: response.usage.completion_tokens,
              totalTokens: response.usage.total_tokens,
            }
          : undefined,
      };

      if (message.tool_calls) {
        result.toolCalls = message.tool_calls.map((tc) => ({
          id: tc.id,
          type: tc.type,
          function: {
            name: tc.function.name,
            arguments: tc.function.arguments,
          },
        }));
        logger.info('Tool calls detected', { requestId, count: result.toolCalls.length });
      }

      logger.info('OpenAI chat request completed', {
        requestId,
        model: this.model,
        durationMs,
        finishReason: result.finishReason,
        totalTokens: result.usage?.totalTokens,
      });

      return result;
    } catch (error) {
      const durationMs = Date.now() - startTime;
      logger.error('OpenAI chat request failed', error, {
        requestId,
        model: this.model,
        durationMs,
      });
      throw error;
    }
  }
}

/**
 * Create an OpenAI client from environment variables
 */
export function createOpenAIClient(): OpenAIClient {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('Missing required environment variable: OPENAI_API_KEY');
  }

  return new OpenAIClient(apiKey);
}
