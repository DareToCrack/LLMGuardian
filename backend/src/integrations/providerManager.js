const openaiClient = require('./openaiClient');
const geminiClient = require('./geminiClient');
const { getApiKey, isProviderConfigured } = require('../config/providers');
const logger = require('../utils/logger');

/**
 * Provider Manager — unified interface for all AI provider clients.
 * Handles provider selection, key resolution, and fallback logic.
 */

const CLIENTS = {
  openai: openaiClient,
  gemini: geminiClient,
};

/**
 * Send a prompt through the specified provider.
 *
 * @param {object} opts
 * @param {string} opts.provider   - 'openai' | 'gemini' | 'custom'
 * @param {string} opts.prompt
 * @param {string} [opts.systemPrompt]
 * @param {string} [opts.model]
 * @param {string} [opts.apiKey]   - Override; falls back to env var
 * @param {number} [opts.maxTokens]
 * @param {number} [opts.timeout]
 */
const sendPrompt = async ({ provider = 'openai', apiKey, ...rest }) => {
  const client = CLIENTS[provider];
  if (!client) throw new Error(`Provider "${provider}" is not supported`);

  // Resolve API key: explicit override > env var
  const resolvedKey = apiKey || getApiKey(provider);
  if (!resolvedKey) {
    throw new Error(`No API key configured for provider "${provider}". Set ${provider.toUpperCase()}_API_KEY in .env`);
  }

  logger.info(`[ProviderManager] Sending prompt via ${provider}`);
  return client.sendPrompt({ ...rest, apiKey: resolvedKey });
};

/**
 * Get status of all configured providers.
 */
const getProviderStatus = () => {
  return Object.keys(CLIENTS).map((id) => ({
    id,
    name: id.charAt(0).toUpperCase() + id.slice(1),
    configured: isProviderConfigured(id),
  }));
};

/**
 * Validate a provider's API key.
 */
const validateProvider = async (provider, apiKey) => {
  const client = CLIENTS[provider];
  if (!client) return { valid: false, error: 'Unknown provider' };
  const key = apiKey || getApiKey(provider);
  if (!key) return { valid: false, error: 'No API key provided' };
  return client.validateApiKey(key);
};

module.exports = { sendPrompt, getProviderStatus, validateProvider };
