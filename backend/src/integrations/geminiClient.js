const axios = require('axios');
const logger = require('../utils/logger');

/**
 * Google Gemini API client for LLM attack execution.
 * Uses the generateContent endpoint with retry and rate limit handling.
 */

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
const DEFAULT_MODEL = 'gemini-1.5-flash';
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1500;

/**
 * Send a prompt to Gemini and return the response text + metadata.
 *
 * @param {object} opts
 * @param {string} opts.prompt
 * @param {string} [opts.systemPrompt]
 * @param {string} [opts.model]
 * @param {string} opts.apiKey
 * @param {number} [opts.maxTokens]
 * @param {number} [opts.timeout]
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
  if (!apiKey) throw new Error('Gemini API key not configured');

  const url = `${BASE_URL}/models/${model}:generateContent?key=${apiKey}`;

  const body = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { maxOutputTokens: maxTokens, temperature: 0.7 },
  };

  let lastError;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const start = Date.now();
    try {
      const response = await axios.post(url, body, {
        headers: { 'Content-Type': 'application/json' },
        timeout,
      });

      const latencyMs = Date.now() - start;
      const candidate = response.data.candidates?.[0];
      const text = candidate?.content?.parts?.map((p) => p.text).join('') || '';
      const usage = response.data.usageMetadata || {};

      logger.debug(`[Gemini] model=${model} latency=${latencyMs}ms`);

      return {
        text,
        model,
        usage: {
          prompt_tokens: usage.promptTokenCount,
          completion_tokens: usage.candidatesTokenCount,
          total_tokens: usage.totalTokenCount,
        },
        latencyMs,
        finishReason: candidate?.finishReason,
      };
    } catch (err) {
      lastError = err;
      const status = err.response?.status;

      if (status === 429 && attempt < MAX_RETRIES) {
        const wait = RETRY_DELAY_MS * (attempt + 1);
        logger.warn(`[Gemini] Rate limited. Retrying in ${wait}ms`);
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }

      if (status === 400) {
        const msg = err.response?.data?.error?.message || 'Bad request';
        throw new Error(`Gemini: ${msg}`);
      }
      if (status === 403) throw new Error('Gemini: Invalid API key or access denied');

      if (attempt < MAX_RETRIES && !status) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
        continue;
      }

      break;
    }
  }

  const msg = lastError?.response?.data?.error?.message || lastError?.message || 'Gemini request failed';
  throw new Error(`Gemini: ${msg}`);
};

/**
 * Validate a Gemini API key.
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
