const { validationResult } = require('express-validator');
const { errorResponse } = require('../utils/response');

/**
 * Runs express-validator checks and returns 422 if any fail
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return errorResponse(res, 'Validation failed', 422, errors.array());
  }
  next();
};

module.exports = validate;
