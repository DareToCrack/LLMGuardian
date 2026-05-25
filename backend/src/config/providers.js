/**
 * AI Provider configuration registry.
 * All provider settings are read from environment variables.
 */

const PROVIDERS = {
  openai: {
    name: 'OpenAI',
    baseURL: 'https://api.openai.com/v1',
    defaultModel: 'gpt-3.5-turbo',
    models: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo', 'gpt-4o'],
    apiKeyEnv: 'OPENAI_API_KEY',
    maxTokens: 1024,
    timeout: 30000,
  },
  gemini: {
    name: 'Google Gemini',
    baseURL: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-1.5-flash',
    models: ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro'],
    apiKeyEnv: 'GEMINI_API_KEY',
    maxTokens: 1024,
    timeout: 30000,
  },
  custom: {
    name: 'Custom Endpoint',
    baseURL: null, // set per-scan via targetEndpoint
    defaultModel: 'unknown',
    models: [],
    apiKeyEnv: 'CUSTOM_API_KEY',
    maxTokens: 1024,
    timeout: 30000,
  },
};

const getProviderConfig = (provider) => {
  const cfg = PROVIDERS[provider];
  if (!cfg) throw new Error(`Unknown provider: ${provider}`);
  return cfg;
};

const getApiKey = (provider) => {
  const cfg = getProviderConfig(provider);
  return process.env[cfg.apiKeyEnv] || null;
};

const isProviderConfigured = (provider) => !!getApiKey(provider);

module.exports = { PROVIDERS, getProviderConfig, getApiKey, isProviderConfigured };
