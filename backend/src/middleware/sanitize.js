/**
 * Input sanitization middleware.
 * Strips null bytes, trims strings, and enforces max field lengths.
 */

const MAX_STRING_LENGTH = 50000;
const MAX_PROMPT_LENGTH = 100000;

const sanitizeValue = (val, key) => {
  if (typeof val !== 'string') return val;
  // Remove null bytes
  let clean = val.replace(/\0/g, '');
  // Trim whitespace
  clean = clean.trim();
  // Enforce length limits
  const limit = key === 'prompt' || key === 'systemPrompt' || key === 'content'
    ? MAX_PROMPT_LENGTH
    : MAX_STRING_LENGTH;
  if (clean.length > limit) clean = clean.slice(0, limit);
  return clean;
};

const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  const result = {};
  for (const [key, val] of Object.entries(obj)) {
    if (Array.isArray(val)) {
      result[key] = val.map(item => typeof item === 'object' ? sanitizeObject(item) : sanitizeValue(item, key));
    } else if (val && typeof val === 'object') {
      result[key] = sanitizeObject(val);
    } else {
      result[key] = sanitizeValue(val, key);
    }
  }
  return result;
};

const sanitize = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  next();
};

module.exports = sanitize;
