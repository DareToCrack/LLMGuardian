const { getProviderStatus, validateProvider } = require('../integrations/providerManager');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * GET /api/v1/providers
 * Return status of all configured AI providers.
 */
const getProviders = (req, res) => {
  const providers = getProviderStatus();
  return successResponse(res, { providers }, 'Provider status retrieved');
};

/**
 * POST /api/v1/providers/validate
 * Validate an API key for a given provider.
 */
const validateKey = async (req, res, next) => {
  try {
    const { provider, apiKey } = req.body;
    if (!provider) return errorResponse(res, 'provider is required', 400);

    const result = await validateProvider(provider, apiKey);
    return successResponse(res, result, result.valid ? 'API key is valid' : 'API key validation failed');
  } catch (error) {
    next(error);
  }
};

module.exports = { getProviders, validateKey };
