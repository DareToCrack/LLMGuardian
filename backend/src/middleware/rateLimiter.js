const rateLimit = require('express-rate-limit');

/**
 * General API rate limiter — 200 req / 15 min per IP
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

/**
 * Strict limiter for scan execution — 20 scans / 15 min per IP
 */
const scanLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Scan rate limit exceeded. Maximum 20 scans per 15 minutes.' },
});

/**
 * Provider validation limiter — 10 req / 5 min
 */
const providerLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Provider validation rate limit exceeded.' },
});

module.exports = { apiLimiter, scanLimiter, providerLimiter };
