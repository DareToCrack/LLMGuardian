const Vulnerability = require('../models/Vulnerability');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');

/**
 * GET /api/v1/findings
 */
const getFindings = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const { severity, category, status, scanId } = req.query;

    const filter = {};
    if (severity) filter.severity = severity;
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (scanId) filter.scanId = scanId;

    const [findings, total] = await Promise.all([
      Vulnerability.find(filter)
        .populate('scanId', 'targetName targetEndpoint status')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Vulnerability.countDocuments(filter),
    ]);

    return paginatedResponse(res, findings, total, page, limit, 'Findings retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/findings/:id
 */
const getFindingById = async (req, res, next) => {
  try {
    const finding = await Vulnerability.findById(req.params.id).populate('scanId');
    if (!finding) return errorResponse(res, 'Finding not found', 404);
    return successResponse(res, { finding }, 'Finding retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/findings/:id/status
 * Update finding workflow status
 */
const updateFindingStatus = async (req, res, next) => {
  try {
    const { status, analystNotes } = req.body;
    const update = { status };
    if (analystNotes) update.analystNotes = analystNotes;
    if (status === 'confirmed') update.confirmedAt = new Date();
    if (status === 'remediated') update.remediatedAt = new Date();

    const finding = await Vulnerability.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!finding) return errorResponse(res, 'Finding not found', 404);
    return successResponse(res, { finding }, 'Finding status updated');
  } catch (error) {
    next(error);
  }
};

module.exports = { getFindings, getFindingById, updateFindingStatus };
