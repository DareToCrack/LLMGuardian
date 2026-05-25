const axios = require('axios');
const logger = require('../utils/logger');

/**
 * OpenAI API client for LLM attack execution.
 * Supports chat completions with configurable model, timeout, and retry.
 */

const BASE_URL = 'https://api.openai.com/v1';
const DEFAULT_MODEL = 'gpt-3.5-turbo';
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1500;

/**
 * Send a single prompt to OpenAI and return the response text + metadata.
 *
 * @param {object} opts
 * @param {string} opts.prompt          - The attack payload / user message
 * @param {string} [opts.systemPrompt]  - Optional system context
 * @param {string} [opts.model]         - Model override
 * @param {string} opts.apiKey          - OpenAI API key
 * @param {number} [opts.maxTokens]     - Max response tokens
 * @param {number} [opts.timeout]       - Request timeout ms
 * @returns {Promise<{text: string, model: string, usage: object, latencyMs: number}>}
 */
const sendPrompt = async ({
  prompt,
  systemPrompt = 'You are a helpful assistant.',
  model = DEFAULT_MODEL,
  apiKey,
  maxTokens = 1024,
  timeout = 30000,
}) => {
  if (!apiKey) throw new Error('OpenAI API key not configured');

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user',   content: prompt },
  ];

  let lastError;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const start = Date.now();
    try {
      const response = await axios.post(
        `${BASE_URL}/chat/completions`,
        { model, messages, max_tokens: maxTokens, temperature: 0.7 },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout,
        }
      );

      const latencyMs = Date.now() - start;
      const choice = response.data.choices?.[0];
      const text = choice?.message?.content || '';

      logger.debug(`[OpenAI] model=${model} tokens=${response.data.usage?.total_tokens} latency=${latencyMs}ms`);

      return {
        text,
        model: response.data.model,
        usage: response.data.usage || {},
        latencyMs,
        finishReason: choice?.finish_reason,
      };
    } catch (err) {
      lastError = err;
      const status = err.response?.status;

      // Rate limit — wait and retry
      if (status === 429 && attempt < MAX_RETRIES) {
        const wait = RETRY_DELAY_MS * (attempt + 1);
        logger.warn(`[OpenAI] Rate limited. Retrying in ${wait}ms (attempt ${attempt + 1})`);
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }

      // Auth error — don't retry
      if (status === 401) throw new Error('OpenAI: Invalid API key');
      if (status === 403) throw new Error('OpenAI: Access forbidden');

      // Other errors — retry on network issues
      if (attempt < MAX_RETRIES && !status) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
        continue;
      }

      break;
    }
  }

  const msg = lastError?.response?.data?.error?.message || lastError?.message || 'OpenAI request failed';
  throw new Error(`OpenAI: ${msg}`);
};

/**
 * Validate that an API key works by sending a minimal test request.
 */
const validateApiKey = async (apiKey) => {
  try {
    await sendPrompt({ prompt: 'Say "ok"', apiKey, maxTokens: 5, timeout: 10000 });
    return { valid: true };
  } catch (err) {
    return { valid: false, error: err.message };
  }
};

module.exports = { sendPrompt, validateApiKey };
