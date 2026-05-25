const Payload = require('../models/Payload');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');
const payloadLibrary = require('../payloads/payloadLibrary.json');

/**
 * GET /api/v1/payloads
 * Return all payloads with optional category filter
 */
const getPayloads = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const { category, severity, search } = req.query;

    const filter = { isActive: true };
    if (category) filter.category = category;
    if (severity) filter.severity = severity;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const [payloads, total] = await Promise.all([
      Payload.find(filter).sort({ severity: 1, createdAt: -1 }).skip(skip).limit(limit),
      Payload.countDocuments(filter),
    ]);

    return paginatedResponse(res, payloads, total, page, limit, 'Payloads retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/payloads/library
 * Return static payload library from JSON (no DB required)
 */
const getPayloadLibrary = (req, res) => {
  const { category } = req.query;
  if (category && payloadLibrary[category]) {
    return successResponse(res, { [category]: payloadLibrary[category] }, 'Payload library retrieved');
  }
  return successResponse(res, payloadLibrary, 'Full payload library retrieved');
};

/**
 * GET /api/v1/payloads/:id
 */
const getPayloadById = async (req, res, next) => {
  try {
    const payload = await Payload.findById(req.params.id);
    if (!payload) return errorResponse(res, 'Payload not found', 404);
    return successResponse(res, { payload }, 'Payload retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/payloads
 * Create a custom payload
 */
const createPayload = async (req, res, next) => {
  try {
    const payload = await Payload.create(req.body);
    return successResponse(res, { payload }, 'Payload created', 201);
  } catch (error) {
    next(error);
  }
};

module.exports = { getPayloads, getPayloadLibrary, getPayloadById, createPayload };
